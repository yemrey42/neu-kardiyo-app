"use client";

import { useEffect, useState } from "react";
import { ShareButton } from "@/components/ShareButton";
import type { DailyCaseItem } from "@/components/DailyCase";
import { dateLocale, pick, tx, type Lang } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";

function fmt(d: string, lang: Lang) {
  const dt = new Date(`${d}T12:00:00`);
  return Number.isNaN(dt.getTime()) ? d : dt.toLocaleDateString(dateLocale(lang), { day: "numeric", month: "long", year: "numeric" });
}

// Arşiv: her vaka tek satır (başlık); başlığa tıklanınca özet açılır.
export function CaseArchiveList({ cases }: { cases: DailyCaseItem[] }) {
  const lang = useLang();
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    const fromHash = () => {
      const h = decodeURIComponent(window.location.hash.slice(1));
      if (h && cases.some((c) => c.date === h)) {
        setOpen(h);
        requestAnimationFrame(() => document.getElementById(h)?.scrollIntoView({ block: "start" }));
      }
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [cases]);

  return (
    <ul className="divide-y divide-violet-100 overflow-hidden rounded-2xl border border-violet-200 bg-white">
      {cases.map((c) => {
        const isOpen = open === c.date;
        return (
          <li key={c.date + c.url} id={c.date} className={`scroll-mt-24 ${isOpen ? "bg-violet-50/60" : ""}`}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : c.date)}
              aria-expanded={isOpen}
              className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-violet-50"
            >
              <span className="w-28 shrink-0 text-xs text-slate-500">{fmt(c.date, lang)}</span>
              <span className="min-w-0 flex-1 font-medium leading-snug text-slate-900">{pick(lang, c.title, c.titleEn)}</span>
              <span className="hidden shrink-0 rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-violet-700 ring-1 ring-violet-200 sm:inline">
                {pick(lang, c.modality, c.modalityEn)}
              </span>
              <span className={`shrink-0 text-violet-500 transition-transform ${isOpen ? "rotate-90" : ""}`}>›</span>
            </button>
            {isOpen && (
              <div className="px-4 pb-4 sm:pl-[8.75rem]">
                <p className="text-sm leading-relaxed text-slate-600">{pick(lang, c.summary, c.summaryEn)}</p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <a href={c.url} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-violet-700 hover:underline">
                    {pick(lang, c.source, c.sourceEn)} ↗
                  </a>
                  <ShareButton
                    title={tx(lang, "Günün Vakası", "Case of the Day")}
                    heading={tx(lang, `🫀 NEÜ Kardiyoloji – Günün Vakası (${fmt(c.date, lang)})`, `🫀 NEU Cardiology – Case of the Day (${fmt(c.date, lang)})`)}
                    snippet={pick(lang, c.title, c.titleEn)}
                    ask=""
                    url={`/literatur/gunun-vakasi#${c.date}`}
                  />
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
