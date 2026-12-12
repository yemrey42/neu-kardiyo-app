"use client";

import { useEffect, useRef } from "react";
import type { Article } from "@/lib/pubmed";
import { tx } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";

// "Kardiyolojide trend yayınlar": büyük dergilerin güncel kardiyoloji yayınları.
// Şerit kendiliğinden sağa doğru akar; oklarla kaydırılabilir, üzerine gelince durur.
const SHORT: Record<string, string> = {
  "N Engl J Med": "NEJM",
  "J Am Coll Cardiol": "JACC",
  "JAMA Cardiol": "JAMA Cardiology",
};
const STEP = 272; // kart genişliği (256) + boşluk (16)
const SPEED = 0.4; // piksel / kare

export function TrendingPapers({ items }: { items: Article[] }) {
  const lang = useLang();
  const box = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const resumeAt = useRef(0);

  useEffect(() => {
    const el = box.current;
    if (!el || items.length === 0) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const half = () => el.scrollWidth / 2;
    el.scrollLeft = half();
    let pos = el.scrollLeft; // kesirli konum (scrollLeft tam sayıya yuvarlanabiliyor)
    let raf = 0;
    const tick = () => {
      const h = half();
      if (!reduce && !paused.current && performance.now() > resumeAt.current) {
        pos -= SPEED;
        el.scrollLeft = pos;
      } else {
        pos = el.scrollLeft;
      }
      if (pos <= 1) { pos += h; el.scrollLeft = pos; }
      else if (pos >= h * 2 - el.clientWidth - 1) { pos -= h; el.scrollLeft = pos; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [items.length]);

  if (items.length === 0) return null;
  const loop = [...items, ...items];

  const move = (dir: -1 | 1) => {
    const el = box.current;
    if (!el) return;
    resumeAt.current = performance.now() + 4000; // ok tıklanınca bir süre kendiliğinden akmasın
    el.scrollBy({ left: dir * STEP, behavior: "smooth" });
  };

  const arrow = "absolute top-1/2 z-10 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-lg text-brand shadow ring-1 ring-rose-200 hover:bg-rose-50";

  return (
    <section className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50 to-orange-50 py-6 shadow-md shadow-rose-900/5">
      <p className="px-6 text-xs font-semibold uppercase tracking-[0.2em] text-brand">{tx(lang, "Kardiyolojide trend yayınlar", "Trending in cardiology")}</p>
      <div
        className="relative mt-4 flex flex-1 items-center"
        onMouseEnter={() => (paused.current = true)}
        onMouseLeave={() => (paused.current = false)}
      >
        <div
          ref={box}
          className="flex w-full min-w-0 gap-4 overflow-x-auto overscroll-x-contain px-12 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          onTouchStart={() => (paused.current = true)}
          onTouchEnd={() => {
            paused.current = false;
            resumeAt.current = performance.now() + 4000;
          }}
        >
          {loop.map((a, i) => (
            <a
              key={`${a.pmid}-${i}`}
              href={a.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-hidden={i >= items.length || undefined}
              tabIndex={i >= items.length ? -1 : undefined}
              className="flex h-44 w-64 shrink-0 flex-col rounded-xl bg-white/90 p-4 shadow-sm ring-1 ring-rose-200 transition hover:ring-brand"
            >
              <span className="self-start rounded bg-rose-50 px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-brand">
                {SHORT[a.journal] ?? a.journal}
              </span>
              <span className="mt-2 line-clamp-4 text-sm font-semibold leading-snug text-slate-900">{a.title}</span>
              <span className="mt-auto pt-2 text-xs text-slate-500">{a.date}</span>
            </a>
          ))}
        </div>
        <button type="button" aria-label={tx(lang, "Önceki", "Previous")} onClick={() => move(-1)} className={`${arrow} left-2`}>‹</button>
        <button type="button" aria-label={tx(lang, "Sonraki", "Next")} onClick={() => move(1)} className={`${arrow} right-2`}>›</button>
      </div>
    </section>
  );
}
