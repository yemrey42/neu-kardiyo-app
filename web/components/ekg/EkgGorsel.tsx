"use client";

import { useEffect, useRef, useState } from "react";
import type { OyunKimlik } from "@/lib/ekgOyun";

// Yarışma görseli. "banka:12" → EKG okuma bankasındaki 12. EKG (çizim verisi izin kontrollü /api/ekg-bankasi'ndan);
// "sim:12" → simülasyondaki 12. vakanın EKG'si tarayıcıda çizilir;
// "drive:<id>" → kliniğin gerçek EKG'si, izin kontrollü /api/soru-medya üzerinden gelir.

type SimVaka = { id: string; yas: number; c: string; sikayet: string; klinik: string; tani: string; dx: string[]; bulgu: string[]; ekg: unknown; g: string };
type EkgApi = { build: (spec: unknown, seed: number) => unknown; coz: (b: unknown) => unknown; draw: (cv: HTMLCanvasElement, e: unknown, o: { mm: number }) => void };
declare global {
  interface Window { EKG?: EkgApi; VAKA?: { liste: SimVaka[]; grup: { id: string; ad: string }[] } }
}

let loading: Promise<void> | null = null;
export function simYukle(): Promise<void> {
  loading ??= ["/simulasyon/ekg/ekg.js", "/simulasyon/ekg/vakalar.js"].reduce(
    (p, src) => p.then(() => new Promise<void>((ok, fail) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = () => ok();
      s.onerror = () => { loading = null; fail(new Error("EKG yüklenemedi.")); };
      document.head.append(s);
    })),
    Promise.resolve(),
  );
  return loading;
}

const seed = (id: string) => [...id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7);

const baslik = (k?: OyunKimlik): Record<string, string> => (k ? { "x-ekg-oyuncu": k.oyuncu, "x-ekg-jeton": k.jeton } : {});

function SentetikEkg({ gorsel, kimlik, minMm }: { gorsel: string; kimlik?: OyunKimlik; minMm: number }) {
  const [hata, setHata] = useState(false);
  const cv = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let off = false;
    let ro: ResizeObserver | undefined;
    setHata(false);
    const no = Number(gorsel.split(":")[1]);
    const veri = gorsel.startsWith("banka:")
      ? fetch(`/api/ekg-bankasi?no=${no}`, { headers: baslik(kimlik) }).then((r) => { if (!r.ok) throw new Error(); return r.json() as Promise<{ no: number; ekg: unknown }>; })
      : null;
    Promise.all([simYukle(), veri]).then(([, b]) => {
      const v = b ? null : window.VAKA?.liste[no];
      if (off || !window.EKG || (!b && !v)) return;
      const e = b ? window.EKG.build(window.EKG.coz(b.ekg), b.no) : window.EKG.build(v!.ekg, seed(v!.id));
      const draw = () => {
        const w = box.current?.clientWidth;
        if (w && cv.current) window.EKG!.draw(cv.current, e, { mm: Math.max(minMm, w / 256) });
      };
      ro = new ResizeObserver(draw);
      if (box.current) ro.observe(box.current);
    }).catch(() => { if (!off) setHata(true); });
    return () => { off = true; ro?.disconnect(); };
  }, [gorsel, kimlik, minMm]);
  if (hata) return <p className="rounded-xl bg-white/10 p-6 text-center">EKG yüklenemedi. Ekrandaki EKG&apos;ye bakarak cevaplayabilirsin.</p>;
  return (
    <div ref={box} className="overflow-x-auto rounded-xl bg-[#fff6f3]">
      <canvas ref={cv} role="img" aria-label="12 derivasyonlu EKG" className="block" />
    </div>
  );
}

function DriveEkg({ id, kimlik, zoom }: { id: string; kimlik?: OyunKimlik; zoom: boolean }) {
  const [src, setSrc] = useState<string | null>(null);
  const [hata, setHata] = useState(false);
  useEffect(() => {
    let url = "";
    let off = false;
    setSrc(null);
    setHata(false);
    fetch(`/api/soru-medya?id=${encodeURIComponent(id)}`, { headers: baslik(kimlik) })
      .then(async (r) => {
        if (!r.ok) throw new Error();
        url = URL.createObjectURL(await r.blob());
        if (off) URL.revokeObjectURL(url);
        else setSrc(url);
      })
      .catch(() => !off && setHata(true));
    return () => { off = true; if (url) URL.revokeObjectURL(url); };
  }, [id, kimlik]);
  if (hata) return <p className="rounded-xl bg-white/10 p-6 text-center">EKG yüklenemedi. Ekrandaki EKG&apos;ye bakarak cevaplayabilirsin.</p>;
  if (!src) return <div className="aspect-[2/1] animate-pulse rounded-xl bg-white/10" />;
  // eslint-disable-next-line @next/next/no-img-element
  return <div className="overflow-auto rounded-xl bg-white"><img src={src} alt="EKG" className={zoom ? "w-[1100px] max-w-none" : "max-h-[62vh] w-full object-contain"} /></div>;
}

export function EkgGorsel({ gorsel, kimlik, minMm = 0, zoom = false }: { gorsel: string; kimlik?: OyunKimlik; minMm?: number; zoom?: boolean }) {
  if (/^(sim|banka):/.test(gorsel)) return <SentetikEkg gorsel={gorsel} kimlik={kimlik} minMm={minMm} />;
  if (gorsel.startsWith("drive:")) return <DriveEkg id={gorsel.slice(6)} kimlik={kimlik} zoom={zoom} />;
  return null;
}

export const SIK_RENK: Record<string, string> = { A: "#e23b57", B: "#2f7ee6", C: "#c97a0a", D: "#1f9d62", E: "#8a55dd" };
