"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import { EkgGorsel, SIK_RENK, simYukle } from "@/components/ekg/EkgGorsel";
import { rpc, type OyunSoru, type Yonetim } from "@/lib/ekgOyun";

type Aday = { id: string; konu: string; zor?: number; soru: OyunSoru };
const ZOR = ["", "Temel", "Orta", "Zor"];
type Gecmis = { id: string; tarih: string; durum: string; soru: number; kisi: number };
const KEY = "neu-ekg-yonet";
const HARF = ["A", "B", "C", "D", "E"];
const btn = "rounded-xl px-5 py-3 font-semibold disabled:opacity-50";
const tarih = (s: string) => new Date(s).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

/** Simülasyon vakalarını yarışma sorusuna çevirir; şıkların yeri karıştırılır. */
function simAdaylari(): Aday[] {
  const v = window.VAKA;
  if (!v) return [];
  return v.liste.map((x, i) => {
    const s = x.dx.map((m) => [Math.random(), m] as const).sort((a, b) => a[0] - b[0]).map(([, m], k) => ({ h: HARF[k], m }));
    return {
      id: `sim-${x.id}`,
      konu: v.grup.find((g) => g.id === x.g)?.ad ?? "",
      soru: { metin: `${x.yas} yaşında ${x.c === "K" ? "kadın" : "erkek"}: “${x.sikayet}” ${x.klinik} Tanı ne?`, secenekler: s, dogru: s.find((o) => o.m === x.tani)!.h, aciklama: x.bulgu.join(". ") + ".", gorsel: `sim:${i}` },
    };
  });
}

export function YarismaYonet({ gercek, banka }: { gercek: Aday[]; banka: Aday[] }) {
  const [id, setId] = useState<string | null>(null);
  const [y, setY] = useState<Yonetim | null>(null);
  const [hata, setHata] = useState("");

  useEffect(() => { try { setId(sessionStorage.getItem(KEY)); } catch {} }, []);
  const ac = (v: string | null) => { setId(v); setY(null); setHata(""); try { if (v) sessionStorage.setItem(KEY, v); else sessionStorage.removeItem(KEY); } catch {} };

  const cek = useCallback(async () => {
    if (!id) return;
    try {
      const d = await rpc<Yonetim | null>("ekg_oyun_yonet", { p_id: id });
      if (!d) return ac(null);
      setY(d);
      setHata("");
    } catch (e) { setHata((e as Error).message); }
  }, [id]);
  const bitti = y?.durum === "bitti";
  useEffect(() => {
    if (!id) return;
    cek();
    if (bitti) return;
    const t = setInterval(cek, 1000);
    return () => clearInterval(t);
  }, [id, cek, bitti]);

  const ilerle = useCallback(async (durum: string, sira: number) => {
    try { await rpc("ekg_oyun_ilerle", { p_id: id, p_durum: durum, p_sira: sira }); await cek(); } catch (e) { setHata((e as Error).message); }
  }, [id, cek]);

  const uyari = hata && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-red-800">{hata}</p>;
  if (!id) return <>{uyari}<Kurulum gercek={gercek} banka={banka} ac={ac} /></>;
  if (!y) return <>{uyari}<p className="py-20 text-center text-slate-500">Yükleniyor…</p></>;
  if (bitti) return <>{uyari}<Sonuc y={y} geri={() => ac(null)} /></>;
  return <>{uyari}<Sahne y={y} ilerle={ilerle} cek={cek} /></>;
}

function Kurulum({ gercek, banka, ac }: { gercek: Aday[]; banka: Aday[]; ac: (id: string) => void }) {
  const [sim, setSim] = useState<Aday[]>([]);
  const [kaynak, setKaynak] = useState<"banka" | "sim" | "gercek">("banka");
  const [konu, setKonu] = useState("");
  const [zor, setZor] = useState(0);
  const [sec, setSec] = useState<string[]>([]);
  const [sure, setSure] = useState(30);
  const [mesgul, setMesgul] = useState(false);
  const [hata, setHata] = useState("");
  const [gecmis, setGecmis] = useState<Gecmis[]>([]);
  const [sil, setSil] = useState<string | null>(null);
  const yukle = useCallback(() => rpc<Gecmis[]>("ekg_oyunlarim").then(setGecmis).catch((e) => setHata(e.message)), []);
  useEffect(() => { simYukle().then(() => setSim(simAdaylari())).catch((e) => setHata(e.message)); yukle(); }, [yukle]);
  const hepsi = useMemo(() => new Map([...banka, ...gercek, ...sim].map((a) => [a.id, a])), [banka, gercek, sim]);
  const tum = kaynak === "gercek" ? gercek : kaynak === "sim" ? sim : banka;
  const konular = [...new Set(tum.map((a) => a.konu))];
  const liste = tum.filter((a) => (!konu || a.konu === konu) && (!zor || a.zor === zor));
  const cevir = (i: string) => setSec((s) => (s.includes(i) ? s.filter((x) => x !== i) : s.length < 40 ? [...s, i] : s));
  // Aynı tanı bir yarışmada iki kez çıkmasın.
  const rastgele = (n: number) => {
    const gorulen = new Set<string>();
    const dogruSik = (a: Aday) => a.soru.secenekler.find((o) => o.h === a.soru.dogru)?.m ?? a.id;
    setSec(liste.map((a) => [Math.random(), a] as const).sort((a, b) => a[0] - b[0]).filter(([, a]) => !gorulen.has(dogruSik(a)) && gorulen.add(dogruSik(a))).slice(0, n).map(([, a]) => a.id));
  };

  async function baslat() {
    setMesgul(true);
    setHata("");
    try { ac((await rpc<{ id: string }>("ekg_oyun_ac", { p_sorular: sec.map((i) => hepsi.get(i)!.soru), p_sure: sure })).id); }
    catch (e) { setHata((e as Error).message); setMesgul(false); }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section>
        <h1 className="text-3xl font-bold text-slate-900">Canlı EKG yarışması</h1>
        <p className="mt-2 text-slate-600">Soruları seçin, yarışmayı açın, karekodu perdeye yansıtın. Stajyerler telefondan cevaplar, sonuçlar burada görünür.</p>
        {hata && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-red-800">{hata}</p>}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {([["banka", `EKG okuma (${banka.length})`], ["sim", `Acil hastalar (${sim.length})`], ...(gercek.length ? [["gercek", `Gerçek EKG'ler (${gercek.length})`] as const] : [])] as const).map(([k, ad]) => (
            <button key={k} onClick={() => { setKaynak(k); setKonu(""); setZor(0); }} aria-pressed={kaynak === k} className={`rounded-full px-4 py-2 font-medium ${kaynak === k ? "bg-slate-900 text-white" : "bg-slate-200 text-slate-700 hover:bg-slate-300"}`}>{ad}</button>
          ))}
          <span className="ml-auto flex gap-3 text-sm font-medium text-brand">
            <button onClick={() => rastgele(10)} disabled={!liste.length}>Rastgele 10</button>
            <button onClick={() => setSec([])} disabled={!sec.length}>Temizle</button>
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <select value={konu} onChange={(e) => setKonu(e.target.value)} aria-label="Konu" className="rounded-lg border border-slate-300 bg-white px-3 py-2">
            <option value="">Bütün konular</option>
            {konular.map((k) => <option key={k}>{k}</option>)}
          </select>
          {kaynak === "banka" && (
            <select value={zor} onChange={(e) => setZor(Number(e.target.value))} aria-label="Zorluk" className="rounded-lg border border-slate-300 bg-white px-3 py-2">
              <option value={0}>Bütün düzeyler</option>
              {[1, 2, 3].map((z) => <option key={z} value={z}>{ZOR[z]}</option>)}
            </select>
          )}
        </div>
        {liste.length ? (
          <ul className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
            {liste.map((a) => {
              const n = sec.indexOf(a.id);
              return (
                <li key={a.id}>
                  <label className="flex cursor-pointer items-start gap-3 p-3 hover:bg-slate-50">
                    <input type="checkbox" checked={n >= 0} onChange={() => cevir(a.id)} className="mt-1.5 h-4 w-4 accent-red-700" />
                    <span className="min-w-0 flex-1"><b className="text-slate-900">{a.soru.secenekler.find((o) => o.h === a.soru.dogru)?.m}</b> <span className="text-sm text-slate-500">{a.konu}{a.zor ? `, ${ZOR[a.zor].toLocaleLowerCase("tr")}` : ""}</span><span className="block truncate text-sm text-slate-600">{a.soru.metin}</span></span>
                    {n >= 0 && <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-sm font-semibold text-white">{n + 1}</span>}
                  </label>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 text-slate-600">
            {tum.length ? "Bu seçime uyan EKG yok." : "Yükleniyor…"}
          </p>
        )}
      </section>
      <aside className="space-y-6">
        <div className="sticky top-4 rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-4xl font-bold text-slate-900">{sec.length} <span className="text-lg font-medium text-slate-500">soru</span></p>
          <label className="mt-4 block text-sm font-medium">Soru başına süre
            <select value={sure} onChange={(e) => setSure(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base">
              {[20, 30, 45, 60, 90].map((s) => <option key={s} value={s}>{s} saniye</option>)}
            </select>
          </label>
          <button onClick={baslat} disabled={!sec.length || mesgul} className={`${btn} mt-4 w-full bg-brand text-white hover:bg-brand-dark`}>{mesgul ? "Açılıyor…" : "Yarışmayı aç"}</button>
        </div>
        <SinifSifresi />
        {gecmis.length > 0 && (
          <div>
            <h2 className="font-semibold text-slate-900">Önceki yarışmalar</h2>
            <ul className="mt-2 space-y-1 text-sm">
              {gecmis.map((g) => (
                <li key={g.id} className="flex items-center gap-2">
                  <button onClick={() => ac(g.id)} className="flex-1 rounded-lg px-2 py-2 text-left hover:bg-slate-200">{tarih(g.tarih)}<span className="block text-slate-500">{g.soru} soru, {g.kisi} kişi{g.durum !== "bitti" ? ", açık" : ""}</span></button>
                  <button onClick={async () => { if (sil !== g.id) return setSil(g.id); await rpc("ekg_oyun_sil", { p_id: g.id }).catch((e) => setHata(e.message)); setSil(null); yukle(); }} className={sil === g.id ? "font-semibold text-red-700" : "text-slate-500 hover:text-red-700"}>{sil === g.id ? "Kalıcı sil?" : "Sil"}</button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>
    </div>
  );
}

function SinifSifresi() {
  const [v, setV] = useState("");
  const [m, setM] = useState<{ ok: boolean; t: string } | null>(null);
  return (
    <form className="rounded-2xl border border-slate-200 bg-white p-5" onSubmit={async (e) => {
      e.preventDefault();
      try { await rpc("ekg_sifre_belirle", { p_sifre: v }); setM({ ok: true, t: `Yeni şifre: ${v.trim()}. Eski şifreyle girenler çıkarıldı.` }); setV(""); } catch (x) { setM({ ok: false, t: (x as Error).message }); }
    }}>
      <h2 className="font-semibold text-slate-900">Stajyer şifresi</h2>
      <p className="mt-1 text-sm text-slate-600">“EKG okuma” bölümünü açar. Her staj grubunda değiştirin.</p>
      <div className="mt-3 flex gap-2">
        <input value={v} onChange={(e) => setV(e.target.value)} minLength={6} maxLength={60} required autoComplete="off" aria-label="Yeni stajyer şifresi" placeholder="Yeni şifre" className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2" />
        <button className="rounded-lg bg-slate-900 px-4 py-2 font-medium text-white">Kaydet</button>
      </div>
      {m && <p role="status" className={`mt-2 text-sm ${m.ok ? "text-emerald-700" : "text-red-700"}`}>{m.t}</p>}
    </form>
  );
}

function Sahne({ y, ilerle, cek }: { y: Yonetim; ilerle: (d: string, s: number) => Promise<void>; cek: () => void }) {
  const kutu = useRef<HTMLDivElement>(null);
  // Yeni durumla aynı anda hesaplanır; yoksa yeni soru önceki sorunun süresiyle hemen kapanırdı.
  const basla = useMemo(() => performance.now() - (y.gecen ?? 0) * 1000, [y]);
  const [qr, setQr] = useState("");
  const [, tik] = useState(0);
  const adres = typeof window === "undefined" ? "" : `${window.location.origin}/ekg/katil?kod=${y.kod}`;
  useEffect(() => { QRCode.toString(adres, { type: "svg", margin: 1, errorCorrectionLevel: "M" }).then(setQr); }, [adres]);
  useEffect(() => { const i = setInterval(() => tik((n) => n + 1), 200); return () => clearInterval(i); }, []);

  const q = y.sorular[y.sira];
  const gecen = (performance.now() - basla) / 1000;
  const kalan = Math.max(0, Math.ceil(y.sure - gecen));
  const cev = y.cevaplar.filter((c) => c.s === y.sira);
  const son = y.sira === y.sorular.length - 1;
  // Süre bitince ya da herkes cevaplayınca cevap kendiliğinden açılır.
  const kapat = y.durum === "soru" && gecen > 0 && (gecen > y.sure + 1.2 || (y.oyuncular.length > 0 && cev.length >= y.oyuncular.length));
  const kapandi = useRef(-1);
  useEffect(() => { if (kapat && kapandi.current !== y.sira) { kapandi.current = y.sira; ilerle("cevap", y.sira); } }, [kapat, y.sira, ilerle]);

  return (
    <div ref={kutu} className="relative left-1/2 min-h-[calc(100svh-8rem)] w-screen -translate-x-1/2 overflow-auto bg-[#07130f] px-[clamp(14px,3vw,56px)] py-6 text-[#f1fff6]">
      <div className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-white/75">
        <span className="text-lg">{y.durum === "lobi" ? "Katılım açık" : `Soru ${y.sira + 1} / ${y.sorular.length}`}</span>
        <span className="text-lg">Kod <b className="text-2xl tracking-widest text-white">{y.kod}</b></span>
        <span className="ml-auto flex gap-4">
          <button onClick={() => (document.fullscreenElement ? document.exitFullscreen() : kutu.current?.requestFullscreen())} className="hover:text-white">Tam ekran</button>
          <button onClick={() => ilerle("bitti", y.sira)} className="hover:text-white">Yarışmayı bitir</button>
        </span>
      </div>

      {y.durum === "lobi" && (
        <div className="grid items-start gap-10 md:grid-cols-[minmax(240px,34vw)_minmax(0,1fr)]">
          <div className="rounded-2xl bg-white p-3 [&_svg]:block [&_svg]:h-auto [&_svg]:w-full" role="img" aria-label={`Katılım karekodu: ${adres}`} dangerouslySetInnerHTML={{ __html: qr }} />
          <div>
            <p className="text-3xl font-bold leading-tight md:text-5xl">Karekodu okut, adını yaz</p>
            <p className="mt-3 text-xl text-white/75">ya da <b className="text-white">{adres.replace(/^https?:\/\/(www\.)?/, "").split("?")[0]}</b> adresinde kodu gir</p>
            <p className="mt-3 text-7xl font-bold tracking-[.12em] text-[#8df5a6]">{y.kod}</p>
            <button onClick={() => ilerle("soru", 0)} disabled={!y.oyuncular.length} className={`${btn} mt-6 bg-[#6ff0a4] text-xl text-[#04210f]`}>{y.oyuncular.length ? `${y.oyuncular.length} kişiyle başlat` : "Katılımcı bekleniyor"}</button>
            <ul className="mt-6 flex flex-wrap gap-2">
              {y.oyuncular.map((o) => (
                <li key={o.id}><button title="Listeden çıkar" onClick={async () => { await rpc("ekg_oyuncu_at", { p_id: y.id, p_oyuncu: o.id }).catch(() => {}); cek(); }} className="rounded-lg bg-white/10 px-3 py-1.5 text-lg hover:bg-red-700 hover:line-through">{o.ad}</button></li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {y.durum === "soru" && gecen < 0 && <p className="grid min-h-[50vh] place-items-center text-[22vh] font-bold">{Math.ceil(-gecen)}</p>}

      {q && (y.durum === "cevap" || (y.durum === "soru" && gecen >= 0)) && (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
          <div>
            <EkgGorsel gorsel={q.gorsel} />
            <p className="mt-4 text-[clamp(18px,1.7vw,28px)] font-semibold leading-snug">{q.metin}</p>
          </div>
          <div>
            {y.durum === "soru" && (
              <div className="mb-4 flex items-end justify-between"><span className="text-7xl font-bold tabular-nums leading-none">{kalan}</span><span className="text-right text-lg text-white/75"><b className="text-3xl text-white">{cev.length}</b> / {y.oyuncular.length}<br />cevap</span></div>
            )}
            <ul className="space-y-2">
              {q.secenekler.map((s) => {
                const n = cev.filter((c) => c.h === s.h).length;
                const acik = y.durum === "cevap";
                const d = acik && s.h === q.dogru;
                return (
                  <li key={s.h} className={`relative overflow-hidden rounded-xl text-[clamp(17px,1.35vw,23px)] font-semibold ${acik && !d ? "opacity-55" : ""} ${d ? "ring-4 ring-white" : ""}`} style={{ background: acik ? "#ffffff14" : SIK_RENK[s.h] }}>
                    {acik && <span className="absolute inset-y-0 left-0" style={{ width: `${cev.length ? (n / cev.length) * 100 : 0}%`, background: SIK_RENK[s.h] }} />}
                    <span className="relative flex items-center gap-3 px-4 py-3.5"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-black/30">{s.h}</span><span className="flex-1">{s.m}</span>{acik && <b className="tabular-nums">{n}</b>}</span>
                  </li>
                );
              })}
            </ul>
            {y.durum === "soru" ? (
              <button onClick={() => ilerle("cevap", y.sira)} className={`${btn} mt-5 border border-white/30`}>Cevabı şimdi göster</button>
            ) : (
              <>
                {q.aciklama && <p className="mt-4 rounded-xl bg-white/10 p-4 text-lg leading-relaxed">{q.aciklama}</p>}
                <ol className="mt-4 space-y-1 text-lg">{y.oyuncular.slice(0, 5).map((o, i) => <li key={o.id} className="flex gap-3"><b className="w-6 text-[#8df5a6]">{i + 1}</b><span className="flex-1">{o.ad}</span><span className="tabular-nums text-white/75">{o.puan}</span></li>)}</ol>
                <button onClick={() => (son ? ilerle("bitti", y.sira) : ilerle("soru", y.sira + 1))} className={`${btn} mt-5 bg-[#6ff0a4] text-lg text-[#04210f]`}>{son ? "Sonuçları göster" : "Sıradaki soru"}</button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Sonuc({ y, geri }: { y: Yonetim; geri: () => void }) {
  const soru = y.sorular.slice(0, y.sira + 1);
  const bul = (o: string, s: number) => y.cevaplar.find((c) => c.o === o && c.s === s);
  const oran = soru.map((_, s) => { const c = y.cevaplar.filter((x) => x.s === s); return c.length ? Math.round((c.filter((x) => x.d).length / c.length) * 100) : null; });
  function csv() {
    // = + - @ ile başlayan adlar elektronik tabloda formül sayılmasın
    const h = (v: string | number) => `"${String(v).replace(/^([=+\-@\t])/, "'$1").replace(/"/g, '""')}"`;
    const satir = [["Sıra", "Ad", "Puan", "Doğru", ...soru.map((q, i) => `S${i + 1} (${q.dogru})`)], ...y.oyuncular.map((o, i) => [i + 1, o.ad, o.puan, o.dogru, ...soru.map((_, s) => bul(o.id, s)?.h ?? "")])];
    const url = URL.createObjectURL(new Blob(["\ufeff" + satir.map((r) => r.map(h).join(";")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `ekg-yarisma-${y.tarih.slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-3xl font-bold text-slate-900">Yarışma sonuçları</h1><p className="mt-1 text-slate-600">{tarih(y.tarih)}, {y.oyuncular.length} kişi, {soru.length} soru</p></div>
        <div className="flex gap-2"><button onClick={csv} className={`${btn} border border-slate-300 bg-white`}>Excel için indir (CSV)</button><button onClick={geri} className={`${btn} bg-brand text-white`}>Yeni yarışma</button></div>
      </div>
      <ol className="mt-6 grid gap-3 sm:grid-cols-3">
        {y.oyuncular.slice(0, 3).map((o, i) => <li key={o.id} className={`rounded-2xl p-5 ${i === 0 ? "bg-amber-300 text-amber-950" : "bg-slate-200 text-slate-900"}`}><b className="text-4xl">{i + 1}</b><p className="mt-2 text-xl font-semibold">{o.ad}</p><p>{o.puan} puan, {o.dogru} doğru</p></li>)}
      </ol>
      {soru.length > 0 && (
        <>
          <h2 className="mt-10 text-xl font-bold text-slate-900">Hangi EKG zorladı?</h2>
          <ul className="mt-3 space-y-2">
            {soru.map((q, s) => (
              <li key={s} className="grid grid-cols-[2.5rem_minmax(0,1fr)_minmax(60px,28%)_3.2rem] items-center gap-3">
                <b>S{s + 1}</b><span className="truncate">{q.secenekler.find((o) => o.h === q.dogru)?.m}</span>
                <span className="h-3 overflow-hidden rounded-full bg-slate-200"><span className={`block h-full rounded-full ${(oran[s] ?? 0) < 50 ? "bg-red-600" : "bg-emerald-600"}`} style={{ width: `${oran[s] ?? 0}%` }} /></span>
                <span className="text-right tabular-nums">{oran[s] == null ? "–" : `%${oran[s]}`}</span>
              </li>
            ))}
          </ul>
          <h2 className="mt-10 text-xl font-bold text-slate-900">Kim ne cevap verdi?</h2>
          <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-slate-200 text-left"><th className="p-3">Ad</th><th className="p-3 text-right">Puan</th><th className="p-3 text-right">Doğru</th>{soru.map((q, s) => <th key={s} className="p-3 text-center" title={q.metin}>S{s + 1}</th>)}</tr></thead>
              <tbody>
                {y.oyuncular.map((o) => (
                  <tr key={o.id} className="border-b border-slate-100 last:border-0"><td className="whitespace-nowrap p-3 font-medium">{o.ad}</td><td className="p-3 text-right tabular-nums">{o.puan}</td><td className="p-3 text-right tabular-nums">{o.dogru}</td>
                    {soru.map((_, s) => { const c = bul(o.id, s); return <td key={s} className="p-1.5 text-center"><span className={`inline-grid h-8 w-8 place-items-center rounded-lg font-semibold ${!c ? "text-slate-400" : c.d ? "bg-emerald-100 text-emerald-900" : "bg-red-100 text-red-900"}`}>{c?.h ?? "–"}</span></td>; })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
