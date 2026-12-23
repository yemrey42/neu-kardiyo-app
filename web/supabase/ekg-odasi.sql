-- EKG Odası: canlı yarışma (karekodlu) ve "Gerçek EKG'ler" sınıf şifresi.
-- Supabase → SQL Editor'da bir kez çalıştırın. Tekrar çalıştırmak zararsızdır (kayıtlar silinmez).
--
-- Tablolara dışarıdan doğrudan erişim yoktur (RLS açık, kural ve yetki yok); her şey aşağıdaki
-- fonksiyonlardan geçer. Doğru cevap, süre bitip hoca cevabı açana kadar katılımcıya gönderilmez.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.ekg_oyun (
  id uuid primary key default gen_random_uuid(),
  kod text not null unique check (kod ~ '^[0-9]{6}$'),
  sahip uuid not null,
  durum text not null default 'lobi' check (durum in ('lobi', 'soru', 'cevap', 'bitti')),
  sira int not null default -1,
  sure int not null default 30 check (sure between 10 and 180),
  sorular jsonb not null,           -- [{ metin, secenekler:[{h,m}], dogru, aciklama, gorsel }]
  basladi timestamptz,              -- geçerli sorunun başlama anı
  created_at timestamptz not null default now()
);
create table if not exists public.ekg_oyuncu (
  id uuid primary key default gen_random_uuid(),
  oyun uuid not null references public.ekg_oyun on delete cascade,
  ad text not null check (char_length(ad) between 2 and 24),
  jeton uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now()
);
create unique index if not exists ekg_oyuncu_ad on public.ekg_oyuncu (oyun, lower(ad));
create table if not exists public.ekg_cevap (
  oyuncu uuid not null references public.ekg_oyuncu on delete cascade,
  oyun uuid not null references public.ekg_oyun on delete cascade,
  sira int not null,
  h text not null check (h in ('A', 'B', 'C', 'D', 'E')),
  dogru boolean not null,
  ms int not null,
  puan int not null,
  primary key (oyuncu, sira)
);
create index if not exists ekg_cevap_oyun on public.ekg_cevap (oyun, sira);
create table if not exists public.ekg_sifre (tek boolean primary key default true check (tek), ozet text not null, updated_at timestamptz not null default now());
create table if not exists public.ekg_oturum (jeton uuid primary key default gen_random_uuid(), created_at timestamptz not null default now());
create table if not exists public.ekg_deneme (at timestamptz not null default now());

alter table public.ekg_oyun enable row level security;
alter table public.ekg_oyuncu enable row level security;
alter table public.ekg_cevap enable row level security;
alter table public.ekg_sifre enable row level security;
alter table public.ekg_oturum enable row level security;
alter table public.ekg_deneme enable row level security;
revoke all on public.ekg_oyun, public.ekg_oyuncu, public.ekg_cevap, public.ekg_sifre, public.ekg_oturum, public.ekg_deneme from anon, authenticated;

-- Ekip üyesi mi? (sitedeki currentUserEmail ile aynı kural: "editor" rolü ekip sayılmaz)
create or replace function public.ekg_ekip() returns boolean language sql stable set search_path = '' as $$
  select auth.uid() is not null
     and coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'editor'
     and coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false;
$$;

-- ===== Sınıf şifresi =====
create or replace function public.ekg_sifre_belirle(p_sifre text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.ekg_ekip() then raise exception 'yetki yok'; end if;
  if char_length(trim(p_sifre)) not between 6 and 60 then raise exception 'Şifre en az 6 karakter olmalı.'; end if;
  insert into public.ekg_sifre (tek, ozet) values (true, extensions.crypt(trim(p_sifre), extensions.gen_salt('bf', 8)))
    on conflict (tek) do update set ozet = excluded.ozet, updated_at = now();
  delete from public.ekg_oturum where true;  -- önceki grubun girişleri kapanır
end $$;

-- Doğruysa oturum jetonu, yanlışsa null. Dakikada 60 hatalı denemeden sonra geçici olarak kapanır.
create or replace function public.ekg_giris(p_sifre text) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_ozet text; v_j uuid;
begin
  delete from public.ekg_deneme where at < now() - interval '1 minute';
  if (select count(*) from public.ekg_deneme) >= 60 then return null; end if;
  select ozet into v_ozet from public.ekg_sifre;
  if v_ozet is null or p_sifre is null or char_length(p_sifre) > 60 or extensions.crypt(trim(p_sifre), v_ozet) <> v_ozet then
    insert into public.ekg_deneme default values; return null;
  end if;
  delete from public.ekg_oturum where created_at < now() - interval '60 days';
  insert into public.ekg_oturum default values returning jeton into v_j;
  return v_j;
end $$;

create or replace function public.ekg_oturum_gecerli(p_jeton uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.ekg_oturum where jeton = p_jeton and created_at > now() - interval '60 days');
$$;

-- ===== Yarışma: hoca =====
create or replace function public.ekg_oyun_ac(p_sorular jsonb, p_sure int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_kod text; v_id uuid; q jsonb;
begin
  if not public.ekg_ekip() then raise exception 'yetki yok'; end if;
  if jsonb_typeof(p_sorular) <> 'array' or jsonb_array_length(p_sorular) not between 1 and 40 or length(p_sorular::text) > 200000 then raise exception 'Soru listesi geçersiz.'; end if;
  for q in select * from jsonb_array_elements(p_sorular) loop
    if coalesce(q ->> 'dogru', '') !~ '^[A-E]$' or jsonb_typeof(q -> 'secenekler') <> 'array' or jsonb_array_length(q -> 'secenekler') < 2 then raise exception 'Soru listesi geçersiz.'; end if;
  end loop;
  delete from public.ekg_oyun where created_at < now() - interval '180 days';
  loop
    v_kod := lpad(floor(random() * 1000000)::int::text, 6, '0');
    exit when not exists (select 1 from public.ekg_oyun where kod = v_kod);
  end loop;
  insert into public.ekg_oyun (kod, sahip, sure, sorular) values (v_kod, auth.uid(), p_sure, p_sorular) returning id into v_id;
  return jsonb_build_object('id', v_id, 'kod', v_kod);
end $$;

-- 'soru' (p_sira ile), 'cevap', 'bitti'
create or replace function public.ekg_oyun_ilerle(p_id uuid, p_durum text, p_sira int) returns void language plpgsql security definer set search_path = '' as $$
declare o public.ekg_oyun;
begin
  if not public.ekg_ekip() then raise exception 'yetki yok'; end if;
  select * into o from public.ekg_oyun where id = p_id and sahip = auth.uid() for update;
  if not found then raise exception 'Yarışma bulunamadı.'; end if;
  if p_durum = 'soru' and o.durum in ('lobi', 'cevap') and p_sira = o.sira + 1 and p_sira < jsonb_array_length(o.sorular) then
    update public.ekg_oyun set durum = 'soru', sira = p_sira, basladi = now() + interval '3 seconds' where id = p_id;
  elsif p_durum = 'cevap' and o.durum = 'soru' and p_sira = o.sira then
    update public.ekg_oyun set durum = 'cevap' where id = p_id;
  elsif p_durum = 'bitti' and o.durum <> 'bitti' then
    update public.ekg_oyun set durum = 'bitti' where id = p_id;
  end if;  -- aynı adımın iki kez gelmesi sessizce yok sayılır
end $$;

create or replace function public.ekg_oyuncu_at(p_id uuid, p_oyuncu uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.ekg_ekip() then raise exception 'yetki yok'; end if;
  delete from public.ekg_oyuncu y using public.ekg_oyun o where y.id = p_oyuncu and y.oyun = o.id and o.id = p_id and o.sahip = auth.uid();
end $$;

create or replace function public.ekg_oyun_yonet(p_id uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare o public.ekg_oyun;
begin
  if not public.ekg_ekip() then raise exception 'yetki yok'; end if;
  select * into o from public.ekg_oyun where id = p_id and sahip = auth.uid();
  if not found then return null; end if;
  return jsonb_build_object('id', o.id, 'kod', o.kod, 'durum', o.durum, 'sira', o.sira, 'sure', o.sure, 'sorular', o.sorular, 'tarih', o.created_at,
    'gecen', case when o.basladi is null then null else extract(epoch from now() - o.basladi) end,
    'oyuncular', coalesce((select jsonb_agg(jsonb_build_object('id', y.id, 'ad', y.ad, 'puan', y.puan, 'dogru', y.dogru) order by y.puan desc, y.ad) from
       (select p.id, p.ad, coalesce(sum(c.puan), 0)::int as puan, count(*) filter (where c.dogru)::int as dogru from public.ekg_oyuncu p left join public.ekg_cevap c on c.oyuncu = p.id and (o.durum <> 'soru' or c.sira < o.sira) where p.oyun = o.id group by p.id, p.ad) y), '[]'::jsonb),
    'cevaplar', coalesce((select jsonb_agg(jsonb_build_object('o', c.oyuncu, 's', c.sira, 'h', c.h, 'd', c.dogru)) from public.ekg_cevap c where c.oyun = o.id), '[]'::jsonb));
end $$;

create or replace function public.ekg_oyunlarim() returns jsonb language sql stable security definer set search_path = '' as $$
  select case when public.ekg_ekip() then coalesce((select jsonb_agg(x order by x ->> 'tarih' desc) from
    (select jsonb_build_object('id', o.id, 'tarih', o.created_at, 'durum', o.durum, 'soru', jsonb_array_length(o.sorular), 'kisi', (select count(*) from public.ekg_oyuncu y where y.oyun = o.id)) x
     from public.ekg_oyun o where o.sahip = auth.uid() order by o.created_at desc limit 20) t), '[]'::jsonb) else '[]'::jsonb end;
$$;

create or replace function public.ekg_oyun_sil(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.ekg_ekip() then raise exception 'yetki yok'; end if;
  delete from public.ekg_oyun where id = p_id and sahip = auth.uid();
end $$;

-- ===== Yarışma: katılımcı (girişsiz) =====
create or replace function public.ekg_katil(p_kod text, p_ad text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare o public.ekg_oyun; v_ad text := left(regexp_replace(trim(coalesce(p_ad, '')), '\s+', ' ', 'g'), 24); y public.ekg_oyuncu;
begin
  select * into o from public.ekg_oyun where kod = p_kod and durum <> 'bitti' and created_at > now() - interval '12 hours' for update;
  if not found then return jsonb_build_object('hata', 'Bu kodla açık bir yarışma yok.'); end if;
  if char_length(v_ad) < 2 then return jsonb_build_object('hata', 'En az 2 harfli bir ad yaz.'); end if;
  if (select count(*) from public.ekg_oyuncu where oyun = o.id) >= 200 then return jsonb_build_object('hata', 'Yarışma dolu.'); end if;
  begin
    insert into public.ekg_oyuncu (oyun, ad) values (o.id, v_ad) returning * into y;
  exception when unique_violation then return jsonb_build_object('hata', 'Bu ad alınmış, başka bir ad dene.'); end;
  return jsonb_build_object('oyuncu', y.id, 'jeton', y.jeton, 'ad', y.ad);
end $$;

create or replace function public.ekg_durum(p_oyuncu uuid, p_jeton uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare o public.ekg_oyun; y public.ekg_oyuncu; q jsonb; c public.ekg_cevap; r jsonb; v_puan int; v_yer int;
begin
  select * into y from public.ekg_oyuncu where id = p_oyuncu and jeton = p_jeton;
  if not found then return null; end if;
  select * into o from public.ekg_oyun where id = y.oyun;
  r := jsonb_build_object('ad', y.ad, 'kod', o.kod, 'durum', o.durum, 'sira', o.sira, 'toplam', jsonb_array_length(o.sorular), 'sure', o.sure);
  if o.durum in ('soru', 'cevap') then
    q := o.sorular -> o.sira;
    select * into c from public.ekg_cevap where oyuncu = y.id and sira = o.sira;
    r := r || jsonb_build_object('metin', q -> 'metin', 'secenekler', q -> 'secenekler', 'gorsel', q -> 'gorsel', 'secim', c.h, 'gecen', extract(epoch from now() - o.basladi));
    if o.durum = 'cevap' then r := r || jsonb_build_object('dogru', q -> 'dogru', 'aciklama', q -> 'aciklama', 'kazanilan', coalesce(c.puan, 0)); end if;
  end if;
  if o.durum in ('cevap', 'bitti') then
    select coalesce(sum(puan), 0) into v_puan from public.ekg_cevap where oyuncu = y.id;
    select 1 + count(*) into v_yer from (select sum(puan) p from public.ekg_cevap where oyun = o.id group by oyuncu) t where t.p > v_puan;
    r := r || jsonb_build_object('puan', v_puan, 'yer', v_yer, 'kisi', (select count(*) from public.ekg_oyuncu where oyun = o.id), 'dogruSayi', (select count(*) from public.ekg_cevap where oyuncu = y.id and dogru));
  end if;
  return r;
end $$;

-- Süre içinde ve bir kez. Doğru cevap 500–1000 puan (hızlı olan çok alır).
create or replace function public.ekg_cevapla(p_oyuncu uuid, p_jeton uuid, p_sira int, p_h text) returns boolean language plpgsql security definer set search_path = '' as $$
declare o public.ekg_oyun; v_oyun uuid; q jsonb; s numeric; d boolean;
begin
  select oyun into v_oyun from public.ekg_oyuncu where id = p_oyuncu and jeton = p_jeton;
  if not found then return false; end if;
  select * into o from public.ekg_oyun where id = v_oyun for share;
  s := extract(epoch from now() - o.basladi);
  if o.durum <> 'soru' or o.sira <> p_sira or s < 0 or s > o.sure + 1.5 then return false; end if;
  q := o.sorular -> o.sira;
  if not exists (select 1 from jsonb_array_elements(q -> 'secenekler') e where e ->> 'h' = p_h) then return false; end if;
  d := (q ->> 'dogru') = p_h;
  insert into public.ekg_cevap (oyuncu, oyun, sira, h, dogru, ms, puan)
    values (p_oyuncu, o.id, o.sira, p_h, d, (s * 1000)::int, case when d then 500 + round(500 * greatest(0, 1 - s / o.sure))::int else 0 end)
    on conflict do nothing;
  return found;
end $$;

-- Site sunucusu, yarışmacıya yalnızca o an sorulan sorunun görselini verir.
create or replace function public.ekg_gorsel_izin(p_oyuncu uuid, p_jeton uuid, p_dosya text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.ekg_oyuncu y join public.ekg_oyun o on o.id = y.oyun
    where y.id = p_oyuncu and y.jeton = p_jeton and o.durum in ('soru', 'cevap') and o.sorular -> o.sira ->> 'gorsel' = p_dosya);
$$;

revoke execute on function public.ekg_ekip(), public.ekg_sifre_belirle(text), public.ekg_giris(text), public.ekg_oturum_gecerli(uuid), public.ekg_oyun_ac(jsonb, int),
  public.ekg_oyun_ilerle(uuid, text, int), public.ekg_oyuncu_at(uuid, uuid), public.ekg_oyun_yonet(uuid), public.ekg_oyunlarim(), public.ekg_oyun_sil(uuid),
  public.ekg_katil(text, text), public.ekg_durum(uuid, uuid), public.ekg_cevapla(uuid, uuid, int, text), public.ekg_gorsel_izin(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.ekg_giris(text), public.ekg_oturum_gecerli(uuid), public.ekg_katil(text, text), public.ekg_durum(uuid, uuid),
  public.ekg_cevapla(uuid, uuid, int, text), public.ekg_gorsel_izin(uuid, uuid, text) to anon, authenticated;
grant execute on function public.ekg_sifre_belirle(text), public.ekg_oyun_ac(jsonb, int), public.ekg_oyun_ilerle(uuid, text, int), public.ekg_oyuncu_at(uuid, uuid),
  public.ekg_oyun_yonet(uuid), public.ekg_oyunlarim(), public.ekg_oyun_sil(uuid) to authenticated;
