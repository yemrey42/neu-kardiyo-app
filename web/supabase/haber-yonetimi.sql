-- Haber Yönetimi: haber / anı paylaşımları ve fotoğraf deposu.
-- Supabase → SQL Editor'da bir kez çalıştırın. Tekrar çalıştırmak zararsızdır.
--
-- Yetki, kullanıcının app_metadata.role değerinden gelir (yalnızca Supabase yöneticisi değiştirebilir):
--   'editor' → yalnızca Haber Yönetimi; sitenin diğer giriş gerektiren bölümleri kapalı.
--   'admin'  → Haber Yönetimi + sitenin tamamı.
-- Rol vermek için (e-postayı değiştirin):
--   update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"editor"}'::jsonb
--   where email = 'kisi@ornek.com';
-- Rolü kaldırmak için:
--   update auth.users set raw_app_meta_data = raw_app_meta_data - 'role' where email = 'kisi@ornek.com';

create table if not exists public.haberler (
  id uuid primary key default gen_random_uuid(),
  kategori text not null default 'haber'
    check (kategori in ('haber', 'anjiyo', 'servis', 'yogun-bakim', 'ekokardiyografi', 'aritmi', 'egitim')),
  title text not null check (char_length(title) between 2 and 200),
  summary text not null default '' check (char_length(summary) <= 400),
  body text not null default '' check (char_length(body) <= 10000),
  -- [{ "path": "2026/abc.jpg", "w": 1600, "h": 1200 }]
  images jsonb not null default '[]'::jsonb,
  published_at timestamptz not null default now(),
  author_email text default (auth.jwt() ->> 'email'),
  updated_at timestamptz not null default now()
);

-- Tablo daha önce kurulduysa izin verilen kategorileri günceller (2026-12-24: 'aritmi' eklendi).
alter table public.haberler drop constraint if exists haberler_kategori_check;
alter table public.haberler add constraint haberler_kategori_check
  check (kategori in ('haber', 'anjiyo', 'servis', 'yogun-bakim', 'ekokardiyografi', 'aritmi', 'egitim'));

alter table public.haberler enable row level security;

-- Yeni Supabase projelerinde tablolara otomatik yetki verilmiyor; sitenin okuyabilmesi
-- ve editörün yazabilmesi için gerekli (satır bazlı kurallar aşağıda ayrıca sınırlar).
grant select on public.haberler to anon, authenticated;
grant insert, update, delete on public.haberler to authenticated;

create or replace function public.is_haber_editor() returns boolean
language sql stable as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') in ('editor', 'admin');
$$;

drop policy if exists "haberler herkes okur" on public.haberler;
create policy "haberler herkes okur" on public.haberler for select using (true);

drop policy if exists "haberler editor ekler" on public.haberler;
create policy "haberler editor ekler" on public.haberler for insert to authenticated
  with check (public.is_haber_editor());

drop policy if exists "haberler editor gunceller" on public.haberler;
create policy "haberler editor gunceller" on public.haberler for update to authenticated
  using (public.is_haber_editor()) with check (public.is_haber_editor());

drop policy if exists "haberler editor siler" on public.haberler;
create policy "haberler editor siler" on public.haberler for delete to authenticated
  using (public.is_haber_editor());

-- Fotoğraf deposu: herkes görüntüler, yalnızca editör yükler / siler. En fazla 10 MB, yalnızca görsel.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('haber-foto', 'haber-foto', true, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "haber-foto editor yukler" on storage.objects;
create policy "haber-foto editor yukler" on storage.objects for insert to authenticated
  with check (bucket_id = 'haber-foto' and public.is_haber_editor());

drop policy if exists "haber-foto editor gunceller" on storage.objects;
create policy "haber-foto editor gunceller" on storage.objects for update to authenticated
  using (bucket_id = 'haber-foto' and public.is_haber_editor());

drop policy if exists "haber-foto editor siler" on storage.objects;
create policy "haber-foto editor siler" on storage.objects for delete to authenticated
  using (bucket_id = 'haber-foto' and public.is_haber_editor());
