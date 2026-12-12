import Link from "@/components/LocalLink";
import { StudyArt } from "@/components/StudyArt";
import { statusEn, type Study } from "@/lib/content";
import { pick, type Lang } from "@/lib/i18n";

// Klinik çalışma kartları: görsel her zaman görünür, kartlar küçük ve sık dizilir.
export function StudyCards({ studies, lang = "tr" }: { studies: Study[]; lang?: Lang }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {studies.map((s) => {
        const passive = s.status === "pasif";
        return (
          <Link
            key={s.slug}
            href={`/calismalar/${s.slug}`}
            className={
              passive
                ? "group overflow-hidden rounded-xl border border-slate-200 bg-slate-50 opacity-70 hover:opacity-100"
                : "group overflow-hidden rounded-xl border border-sky-200 bg-gradient-to-br from-white to-sky-100/80 transition hover:border-sky-300 hover:shadow-md"
            }
          >
            <div className="overflow-hidden border-b border-sky-100">
              <div className="transition duration-300 group-hover:scale-105">
                <StudyArt slug={s.slug} muted={passive} height="h-20" en={lang === "en"} />
              </div>
            </div>
            <div className="px-3.5 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-medium uppercase tracking-wide text-brand">{pick(lang, s.area, s.areaEn)}</p>
                <span className={`shrink-0 rounded-full px-1.5 py-px text-[10px] font-medium ${passive ? "bg-slate-200 text-slate-600" : "bg-emerald-100 text-emerald-700"}`}>
                  {lang === "en" ? statusEn[s.status] : s.status}
                </span>
              </div>
              <h2 className="mt-0.5 text-sm font-semibold leading-snug">{pick(lang, s.title, s.titleEn)}</h2>
              <p className="mt-1 line-clamp-2 text-xs text-slate-600" title={pick(lang, s.summary, s.summaryEn)}>{pick(lang, s.summary, s.summaryEn)}</p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
