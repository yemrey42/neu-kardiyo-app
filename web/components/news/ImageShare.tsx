"use client";

import { useEffect, useState } from "react";
import { localHref, tx } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";

// Haberi sosyal medyaya (Instagram vb.) resim olarak paylaşmak için 1080×1350 (4:5) görsel üretir.
// Telefonda sistemin paylaşım menüsü görsel dosyasıyla açılır; bilgisayarda görsel indirilir.
// Instagram paylaşım metnini almadığı için açıklama metni ayrıca panoya kopyalanır.

const W = 1080;
const H = 1350;
const PAD = 84;
const FALLBACK = "/ekip/ekip.jpg";

let fontsReady: Promise<void> | null = null;
function loadFonts() {
  fontsReady ??= Promise.all([
    new FontFace("NeuSans", "url(/odalar/NeuSans.woff2)", { weight: "100 900" }).load(),
    new FontFace("NeuGrotesk", "url(/odalar/NeuGrotesk.woff)", { weight: "700" }).load(),
  ])
    .then((faces) => faces.forEach((f) => document.fonts.add(f)))
    .catch(() => {});
  return fontsReady;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, fail) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => ok(img);
    img.onerror = () => fail(new Error("Görsel yüklenemedi."));
    img.src = src;
  });
}

/** Metni verilen genişliğe sığacak satırlara böler; en fazla `max` satır, taşarsa "…" ile biter. */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number, max: number): string[] {
  const words = text.replace(/\s+/g, " ").trim().split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (ctx.measureText(next).width <= width || !line) line = next;
    else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  if (lines.length <= max) return lines;
  const out = lines.slice(0, max);
  let last = out[max - 1];
  while (last && ctx.measureText(`${last}…`).width > width) last = last.slice(0, -1).trimEnd();
  out[max - 1] = `${last}…`;
  return out;
}

async function render({ title, summary, date, image, lang }: CardInput & { lang: "tr" | "en" }): Promise<Blob> {
  await loadFonts();
  let img: HTMLImageElement;
  try {
    img = await loadImage(image || FALLBACK);
  } catch {
    img = await loadImage(FALLBACK);
  }
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // Fotoğraf: tuvali kaplayacak şekilde ortalanır.
  const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
  const iw = img.naturalWidth * s;
  const ih = img.naturalHeight * s;
  ctx.drawImage(img, (W - iw) / 2, (H - ih) / 2, iw, ih);

  // Alttan koyulaşan geçiş (yazı okunur kalsın).
  const g = ctx.createLinearGradient(0, H * 0.28, 0, H);
  g.addColorStop(0, "rgba(12,10,14,0)");
  g.addColorStop(0.45, "rgba(12,10,14,0.72)");
  g.addColorStop(1, "rgba(12,10,14,0.96)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const top = ctx.createLinearGradient(0, 0, 0, 220);
  top.addColorStop(0, "rgba(12,10,14,0.55)");
  top.addColorStop(1, "rgba(12,10,14,0)");
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, W, 220);

  // Üstte marka rozeti.
  const brand = lang === "en" ? "NEU Cardiology" : "NEÜ Kardiyoloji";
  ctx.font = "700 34px NeuSans, sans-serif";
  const bw = ctx.measureText(brand).width + 56;
  ctx.fillStyle = "#b91c1c";
  ctx.beginPath();
  ctx.roundRect(PAD, PAD, bw, 64, 32);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "middle";
  ctx.fillText(brand, PAD + 28, PAD + 33);

  // Alttan yukarı: alt bilgi, özet, başlık, tarih.
  ctx.textBaseline = "alphabetic";
  let y = H - PAD;
  ctx.fillStyle = "#b91c1c";
  ctx.fillRect(PAD, y - 6, 72, 6);
  ctx.font = "600 30px NeuSans, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.fillText("neu-cardio.com.tr", PAD + 96, y);
  y -= 70;

  const textW = W - PAD * 2;
  if (summary) {
    ctx.font = "400 36px NeuSans, sans-serif";
    const lines = wrap(ctx, summary, textW, 3);
    ctx.fillStyle = "rgba(255,255,255,0.82)";
    for (let i = lines.length - 1; i >= 0; i--) {
      ctx.fillText(lines[i], PAD, y);
      y -= 50;
    }
    y -= 26;
  }

  // Başlık: sığana kadar küçülür (en fazla 4 satır).
  let size = 84;
  let lines: string[] = [];
  for (; size >= 56; size -= 4) {
    ctx.font = `700 ${size}px NeuGrotesk, NeuSans, sans-serif`;
    lines = wrap(ctx, title, textW, 99);
    if (lines.length <= 4) break;
  }
  if (lines.length > 4) lines = wrap(ctx, title, textW, 4);
  const lh = Math.round(size * 1.12);
  ctx.fillStyle = "#fff";
  for (let i = lines.length - 1; i >= 0; i--) {
    ctx.fillText(lines[i], PAD, y);
    y -= lh;
  }

  if (date) {
    y -= 6;
    ctx.font = "600 32px NeuSans, sans-serif";
    ctx.fillStyle = "#fbbf24";
    ctx.fillText(date, PAD, y);
  }

  return new Promise((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error("Görsel üretilemedi."))), "image/jpeg", 0.92));
}

type CardInput = { title: string; summary?: string; date?: string; image?: string };

export function ImageShare({ title, summary, date, image, path }: CardInput & { path: string }) {
  const lang = useLang();
  const [open, setOpen] = useState(false);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [canShareFile, setCanShareFile] = useState(false);

  const url = () => location.origin + localHref(lang, path);
  const caption = () => [title, summary?.trim(), url()].filter(Boolean).join("\n\n");
  const fileName = "neu-kardiyoloji.jpg";

  useEffect(() => {
    if (!open || blob) return;
    let alive = true;
    render({ title, summary, date, image, lang })
      .then((b) => {
        if (!alive) return;
        setBlob(b);
        setPreview(URL.createObjectURL(b));
        const f = new File([b], fileName, { type: "image/jpeg" });
        setCanShareFile(!!navigator.canShare?.({ files: [f] }));
      })
      .catch((e) => alive && setStatus(e instanceof Error ? e.message : String(e)));
    return () => {
      alive = false;
    };
  }, [open, blob, title, summary, date, image, lang]);

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  const copyCaption = async () => {
    try {
      await navigator.clipboard.writeText(caption());
      return true;
    } catch {
      return false;
    }
  };

  const share = async () => {
    if (!blob) return;
    const copied = await copyCaption();
    try {
      await navigator.share({ files: [new File([blob], fileName, { type: "image/jpeg" })], text: caption() });
      if (copied) setStatus(tx(lang, "Açıklama metni panoya kopyalandı.", "Caption copied to clipboard."));
    } catch {}
  };

  const download = async () => {
    if (!blob || !preview) return;
    const a = document.createElement("a");
    a.href = preview;
    a.download = fileName;
    a.click();
    const copied = await copyCaption();
    setStatus(
      copied
        ? tx(lang, "Görsel indirildi, açıklama metni panoya kopyalandı.", "Image downloaded, caption copied to clipboard.")
        : tx(lang, "Görsel indirildi.", "Image downloaded."),
    );
  };

  const btn = "rounded-lg px-4 py-2 text-sm font-semibold";
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm hover:border-brand hover:text-brand"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
        </svg>
        {tx(lang, "Resimli paylaş", "Share as image")}
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setOpen(false)}>
          <div className="max-h-full w-full max-w-sm overflow-auto rounded-2xl bg-white p-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="aspect-[4/5] overflow-hidden rounded-xl bg-slate-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {preview ? <img src={preview} alt="" className="h-full w-full object-cover" /> : <div className="h-full w-full animate-pulse bg-slate-800" />}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {canShareFile && (
                <button type="button" disabled={!blob} onClick={share} className={`${btn} bg-brand text-white hover:bg-brand-dark disabled:opacity-60`}>
                  {tx(lang, "Paylaş", "Share")}
                </button>
              )}
              <button
                type="button"
                disabled={!blob}
                onClick={download}
                className={`${btn} ${canShareFile ? "ring-1 ring-slate-300 hover:bg-slate-50" : "bg-brand text-white hover:bg-brand-dark"} disabled:opacity-60`}
              >
                {tx(lang, "Görseli indir", "Download image")}
              </button>
              <button
                type="button"
                onClick={async () => setStatus((await copyCaption()) ? tx(lang, "Açıklama metni kopyalandı.", "Caption copied.") : null)}
                className={`${btn} ring-1 ring-slate-300 hover:bg-slate-50`}
              >
                {tx(lang, "Metni kopyala", "Copy caption")}
              </button>
              <button type="button" onClick={() => setOpen(false)} className={`${btn} ml-auto text-slate-500 hover:text-slate-800`}>
                {tx(lang, "Kapat", "Close")}
              </button>
            </div>
            {status && <p className="mt-3 text-sm text-emerald-700">{status}</p>}
          </div>
        </div>
      )}
    </>
  );
}
