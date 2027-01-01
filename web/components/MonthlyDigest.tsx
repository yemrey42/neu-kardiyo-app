import Link from "@/components/LocalLink";
import digest from "@/content/aylik-ozet.json";
import { YearCard } from "@/components/yil-ozeti/YearReview";
import { ShareButton } from "@/components/ShareButton";
import { getLang } from "@/lib/lang";
import { pick, tx, type Lang } from "@/lib/i18n";

// Literatür sayfasının sağ sütunu: ayda bir hazırlanan kısa özet.
// İçerik web/content/aylik-ozet.json dosyasından gelir; en yeni ay en üstte durur.
// *En alanları sitenin /en sürümü içindir; yoksa Türkçesi gösterilir.
export type Item = {
  category: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  categoryEn?: string;
  titleEn?: string;
  summaryEn?: string;
  sourceEn?: string;
};
export type Issue = { month: string; title: string; intro?: string; items: Item[]; titleEn?: string; introEn?: string };

const CATEGORY_STYLE: Record<string, string> = {
  Kılavuz: "bg-red-50 text-brand",
  Konsensüs: "bg-amber-50 text-amber-700",
  Kongre: "bg-white text-teal-700 ring-1 ring-teal-200",
  Değişiklik: "bg-emerald-50 text-emerald-700",
};

export function IssueItems({ month, monthTitle, items, lang = "tr" }: { month: string; monthTitle: string; items: Item[]; lang?: Lang }) {
  return (
    <ul className="space-y-3">
      {items.map((it, i) => (
        <li key={it.title} id={`${month}-${i + 1}`} className="scroll-mt-24 rounded-xl bg-white/80 p-4 shadow-sm ring-1 ring-teal-200">
          <span className={`inline-block rounded px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${CATEGORY_STYLE[it.category] ?? "bg-slate-100 text-slate-600"}`}>
            {pick(lang, it.category, it.categoryEn)}
          </span>
          <h3 className="mt-2 font-semibold leading-snug text-slate-900">{pick(lang, it.title, it.titleEn)}</h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">{pick(lang, it.summary, it.summaryEn)}</p>
          <div className="mt-2 flex items-center justify-between gap-3">
            <a href={it.url} target="_blank" rel="noopener noreferrer" className="min-w-0 text-xs font-semibold text-teal-700 [overflow-wrap:anywhere] hover:underline">
              {pick(lang, it.source, it.sourceEn)} ↗
            </a>
            <ShareButton
              title={pick(lang, it.title, it.titleEn)}
              heading={tx(lang, `📰 NEÜ Kardiyoloji – Önemli Gelişmeler (${monthTitle})`, `📰 NEU Cardiology – Key Developments (${monthTitle})`)}
              snippet={pick(lang, it.title, it.titleEn)}
              url={`/literatur/aylik-ozet#${month}-${i + 1}`}
              ask=""
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Tüm aylar, en yenisi önce. */
export function allIssues(): Issue[] {
  return [...(digest.issues as Issue[])].sort((a, b) => b.month.localeCompare(a.month));
}

export async function MonthlyDigest() {
  const lang = await getLang();
  const issues = allIssues();
  if (issues.length === 0) return null;
  const [latest, ...older] = issues;
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-300 bg-gradient-to-b from-teal-100 to-cyan-50 p-6 shadow-md shadow-teal-900/5">
      <YearCard lang={lang} />
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">{tx(lang, "Aylık özet", "Monthly digest")}</p>
      <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
        {tx(lang, "Önemli gelişmeler", "Key developments")} <span className="text-teal-700">· {pick(lang, latest.title, latest.titleEn)}</span>
      </h2>
      {latest.intro && <p className="mt-2 text-sm text-slate-600">{pick(lang, latest.intro, latest.introEn)}</p>}
      <div className="mt-5">
        <IssueItems month={latest.month} monthTitle={pick(lang, latest.title, latest.titleEn)} items={latest.items} lang={lang} />
      </div>
      <div className="mt-6 border-t border-teal-200 pt-4">
        {older.length > 0 && (
          <ul className="mb-3 flex flex-wrap gap-2">
            {older.map((iss) => (
              <li key={iss.month}>
                <Link href={`/literatur/aylik-ozet#${iss.month}`} className="inline-block rounded-full bg-white px-3 py-1 text-sm font-medium text-teal-800 ring-1 ring-teal-200 hover:bg-teal-50">
                  {pick(lang, iss.title, iss.titleEn)}
                </Link>
              </li>
            ))}
          </ul>
        )}
        <Link href="/literatur/aylik-ozet" className="text-sm font-semibold text-teal-700 hover:underline">
          {tx(lang, "Tüm aylık özetler →", "All monthly digests →")}
        </Link>
      </div>
    </section>
  );
}
