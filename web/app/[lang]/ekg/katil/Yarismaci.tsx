"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { EkgGorsel, SIK_RENK } from "@/components/ekg/EkgGorsel";
import { rpc, type OyunKimlik, type OyuncuGorunum } from "@/lib/ekgOyun";

const KEY = "neu-ekg-yarisma";
const oku = (): (OyunKimlik & { kod: string }) | null => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "null"); } catch { return null; }
};
const yaz = (v: (OyunKimlik & { kod: string }) | null) => {
  try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch {}
};

export function Yarismaci({ ilkKod }: { ilkKod: string }) {
  const [kod, setKod] = useState(ilkKod);
  const [ad, setAd] = useState("");
  const [hata, setHata] = useState("");
  const [mesgul, setMesgul] = useState(false);
  const [kimlik, setKimlik] = useState<OyunKimlik | null>(null);
  const [g, setG] = useState<OyuncuGorunum | null>(null);
  const [kopuk, setKopuk] = useState(false);
  const [secim, setSecim] = useState<{ sira: number; h: string } | null>(null);
  const basla = useRef(0); // sorunun başladığı an (performance.now)
  const [, tik] = useState(0);
  const ekran = useRef<HTMLDivElement>(null);
  // Yeni soru ya da sonuç gelince en üste dön
  const adim = `${g?.durum}-${g?.sira}`;
  useEffect(() => { ekran.current?.scrollTo({ top: 0 }); }, [adim]);

  // Sayfa yenilenirse aynı yarışmaya kaldığı yerden devam
  useEffect(() => {
    const e = oku();
    if (e && (!ilkKod || e.kod === ilkKod)) setKimlik({ oyuncu: e.oyuncu, jeton: e.jeton });
  }, [ilkKod]);

  const cek = useCallback(async () => {
    if (!kimlik) return;
    try {
      const d = await rpc<OyuncuGorunum | null>("ekg_durum", { p_oyuncu: kimlik.oyuncu, p_jeton: kimlik.jeton });
      setKopuk(false);
      if (!d) { yaz(null); setKimlik(null); setG(null); return; }
      if (d.gecen != null) basla.current = performance.now() - d.gecen * 1000;
      setG(d);
    } catch { setKopuk(true); }
  }, [kimlik]);

  const bitti = g?.durum === "bitti";
  useEffect(() => {
    if (!kimlik || bitti) return;
    let t: ReturnType<typeof setTimeout>;
    let off = false;
    const dongu = async () => { await cek(); if (!off) t = setTimeout(dongu, 1300 + Math.random() * 500); };
    dongu();
    const gorunur = () => { if (!document.hidden) cek(); };
    document.addEventListener("visibilitychange", gorunur);
    return () => { off = true; clearTimeout(t); document.removeEventListener("visibilitychange", gorunur); };
  }, [cek, kimlik, bitti]);

  const soruda = g?.durum === "soru";
  useEffect(() => {
    if (!soruda) return;
    const i = setInterval(() => tik((n) => n + 1), 200);
    return () => clearInterval(i);
  }, [soruda]);

  async function katil(e: React.FormEvent) {
    e.preventDefault();
    setHata("");
    if (!/^\d{6}$/.test(kod)) return setHata("6 haneli kodu yaz.");
    setMesgul(true);
    try {
      const r = await rpc<{ hata?: string; oyuncu?: string; jeton?: string }>("ekg_katil", { p_kod: kod, p_ad: ad });
      if (r.hata || !r.oyuncu || !r.jeton) setHata(r.hata ?? "Katılınamadı.");
      else { const k = { oyuncu: r.oyuncu, jeton: r.jeton }; yaz({ ...k, kod }); setKimlik(k); }
    } catch (x) { setHata((x as Error).message); }
    setMesgul(false);
  }

  async function cevapla(h: string) {
    if (!kimlik || !g || secim?.sira === g.sira || g.secim) return;
    const sira = g.sira;
    setSecim({ sira, h });
    for (let i = 0; i < 3; i++) {
      try {
        const ok = await rpc<boolean>("ekg_cevapla", { p_oyuncu: kimlik.oyuncu, p_jeton: kimlik.jeton, p_sira: sira, p_h: h });
        if (!ok) { setHata("Süre doldu, cevap sayılmadı."); setTimeout(() => setHata(""), 2500); }
        return;
      } catch { await new Promise((r) => setTimeout(r, 400)); }
    }
    setSecim(null);
    setHata("Cevap gönderilemedi, tekrar dokun.");
  }

  const kabuk = (c: React.ReactNode) => (
    <div ref={ekran} className={`${kimlik ? "fixed inset-0 z-50 overflow-y-auto" : "relative left-1/2 -my-10 min-h-[calc(100svh-4rem)] w-screen -translate-x-1/2"} bg-[#07130f] text-[#f1fff6]`}>
      <div className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-6">
        {c}
        {kopuk && <p role="status" className="rounded-lg bg-amber-500/20 p-3 text-center text-amber-100">Bağlantı koptu, yeniden deneniyor…</p>}
      </div>
    </div>
  );

  if (!kimlik) {
    return kabuk(
      <form onSubmit={katil} className="mt-4 space-y-4">
        <h1 className="text-4xl font-bold tracking-tight">EKG yarışması</h1>
        <label className="block">Yarışma kodu
          <input value={kod} onChange={(e) => setKod(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="off" placeholder="000000"
            className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-center text-3xl font-bold tracking-[.25em] placeholder:text-white/25" />
        </label>
        <label className="block">Adın ya da takma adın
          <input value={ad} onChange={(e) => setAd(e.target.value)} maxLength={24} autoComplete="off" className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-xl" />
        </label>
        {hata && <p role="alert" className="rounded-lg bg-red-500/25 p-3">{hata}</p>}
        <button disabled={mesgul} className="w-full rounded-xl bg-[#6ff0a4] px-4 py-4 text-xl font-bold text-[#04210f] disabled:opacity-60">{mesgul ? "Katılıyor…" : "Katıl"}</button>
        <p className="text-sm text-white/60">Yazdığın ad sınıf ekranında görünür ve sonuçlarla birlikte hocanda en çok 180 gün saklanır. İstersen takma ad kullan.</p>
      </form>,
    );
  }
  if (!g) return kabuk(<p className="mt-16 text-center text-xl">Bağlanıyor…</p>);

  const ust = <div className="flex items-center justify-between text-sm text-white/70"><b className="text-base text-white">{g.ad}</b><span>{g.sira >= 0 && !bitti ? `Soru ${g.sira + 1} / ${g.toplam}` : `Kod ${g.kod}`}</span></div>;

  if (g.durum === "lobi") {
    return kabuk(<>{ust}<div className="mt-14 text-center"><p className="text-4xl font-bold">Hazırsın</p><p className="mt-3 text-lg text-white/75">Adını ekranda gör. Hocan başlatınca soru burada açılacak.</p></div></>);
  }
  if (bitti) {
    return kabuk(<>{ust}
      <div className="mt-8 text-center"><p className="text-lg text-white/75">Yarışma bitti</p><p className="mt-1 text-7xl font-bold">{g.yer}.</p><p className="mt-1 text-lg text-white/75">{g.kisi} kişi arasında</p>
        <p className="mt-6 text-2xl"><b>{g.dogruSayi}</b> / {Math.min(g.toplam, g.sira + 1)} doğru, <b>{g.puan}</b> puan</p></div>
      <a href="/ekg/simulasyon" className="mt-8 rounded-xl bg-[#6ff0a4] px-4 py-4 text-center text-lg font-bold text-[#04210f]">Acil hastalarla çalış</a>
      <button onClick={() => { yaz(null); setKimlik(null); setG(null); setKod(""); }} className="rounded-xl border border-white/25 px-4 py-3">Başka yarışmaya katıl</button></>);
  }

  const gecen = (performance.now() - basla.current) / 1000;
  const kalan = Math.max(0, Math.ceil(g.sure - gecen));
  if (g.durum === "soru" && gecen < 0) return kabuk(<>{ust}<p className="mt-24 text-center text-8xl font-bold" aria-live="assertive">{Math.ceil(-gecen)}</p></>);

  const benim = g.secim ?? (secim?.sira === g.sira ? secim.h : null);
  const acik = g.durum === "cevap";
  const dogruMu = acik && benim === g.dogru;
  return kabuk(<>
    {ust}
    {acik ? (
      <div className={`rounded-xl p-4 text-center ${dogruMu ? "bg-emerald-600" : "bg-red-700"}`}>
        <p className="text-3xl font-bold">{dogruMu ? "Doğru" : benim ? "Yanlış" : "Cevap vermedin"}</p>
        <p className="mt-1">{dogruMu ? `+${g.kazanilan} puan. ` : ""}{g.yer}. sıradasın, toplam {g.puan} puan</p>
      </div>
    ) : (
      <div className="flex items-center gap-3"><div className="h-2 flex-1 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-[#6ff0a4]" style={{ width: `${Math.max(0, 100 - (gecen / g.sure) * 100)}%` }} /></div><b className="w-9 text-right text-xl tabular-nums">{kalan}</b></div>
    )}
    <p className="text-lg font-semibold leading-snug">{g.metin}</p>
    <div className="grid gap-2">
      {g.secenekler?.map((s) => {
        const sec = benim === s.h;
        const dogru = acik && s.h === g.dogru;
        return (
          <button key={s.h} onClick={() => cevapla(s.h)} disabled={!!benim || acik || kalan === 0} aria-pressed={sec}
            className={`flex min-h-14 items-center gap-3 rounded-xl px-4 py-3 text-left text-lg font-semibold text-white transition ${(benim || acik) && !sec && !dogru ? "opacity-35" : ""} ${dogru ? "ring-4 ring-white" : sec ? "ring-4 ring-white/60" : ""}`}
            style={{ background: SIK_RENK[s.h] }}>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-black/25">{s.h}</span>{s.m}
          </button>
        );
      })}
    </div>
    {!acik && benim && <p className="text-center text-white/75">Cevabın alındı. Sonuç birazdan.</p>}
    {!acik && !benim && kalan === 0 && <p className="text-center text-white/75">Süre doldu.</p>}
    {hata && <p role="alert" className="rounded-lg bg-red-500/25 p-3 text-center">{hata}</p>}
    {acik && g.aciklama && <p className="rounded-xl bg-white/10 p-4 leading-relaxed">{g.aciklama}</p>}
    {/* EKG perdede; telefonda şıkların altında, yana kaydırılarak incelenir. */}
    {g.gorsel && <div className="-mx-4 sm:mx-0"><EkgGorsel gorsel={g.gorsel} kimlik={kimlik} minMm={2.6} zoom /></div>}
  </>);
}
