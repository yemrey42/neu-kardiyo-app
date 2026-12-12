import Link from "@/components/LocalLink";
import data from "@/content/gunun-vakasi.json";
import { ShareButton } from "@/components/ShareButton";
import { getLang } from "@/lib/lang";
import { dateLocale, pick, tx, type Lang } from "@/lib/i18n";

// "Günün vakası": literatürden güncel bir kardiyak görüntüleme vakası.
// İçerik web/content/gunun-vakasi.json'dan gelir; her gün zamanlanmış görev en başa yeni vaka ekler.
export type DailyCaseItem = {
  date: string; // YYYY-MM-DD (sitede gösterildiği gün)
  title: string; // Türkçe kısa başlık
  summary: string; // 2 cümlelik Türkçe özet
  modality: string; // ör. "TEE", "Kardiyak MR"
  source: string; // ör. "JACC Case Reports · 2026"
  url: string;
  video?: boolean; // makalede ek video varsa true; etiket yalnızca o zaman gösterilir
  // İngilizce karşılıklar (site /en sürümü). Yoksa Türkçesi gösterilir.
  titleEn?: string;
  summaryEn?: string;
  modalityEn?: string;
  sourceEn?: string;
};

export function allCases(): DailyCaseItem[] {
  return [...(data.cases as DailyCaseItem[])].sort((a, b) => b.date.localeCompare(a.date));
}

export function formatCaseDate(d: string, lang: Lang = "tr") {
  const dt = new Date(`${d}T12:00:00`);
  return Number.isNaN(dt.getTime()) ? d : dt.toLocaleDateString(dateLocale(lang), { day: "numeric", month: "long", year: "numeric" });
}

export function CaseCard({ c, large = false, lang = "tr" }: { c: DailyCaseItem; large?: boolean; lang?: Lang }) {
  return (
    <article id={c.date} className="scroll-mt-24">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded bg-white px-1.5 py-0.5 font-semibold uppercase tracking-wide text-violet-700 ring-1 ring-violet-200">{pick(lang, c.modality, c.modalityEn)}</span>
        <span className="text-slate-500">{formatCaseDate(c.date, lang)}</span>
        {c.video && <span className="text-violet-700">▶ video</span>}
      </div>
      <h3 className={`mt-2 font-semibold leading-snug text-slate-900 ${large ? "text-lg" : ""}`}>{pick(lang, c.title, c.titleEn)}</h3>
      <p className="mt-1 text-sm leading-relaxed text-slate-600">{pick(lang, c.summary, c.summaryEn)}</p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <a href={c.url} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-violet-700 hover:underline">
          {pick(lang, c.source, c.sourceEn)} ↗
        </a>
        <ShareButton
          title={tx(lang, "Günün Vakası", "Case of the Day")}
          heading={tx(lang, `🫀 NEÜ Kardiyoloji – Günün Vakası (${formatCaseDate(c.date, lang)})`, `🫀 NEU Cardiology – Case of the Day (${formatCaseDate(c.date, lang)})`)}
          snippet={pick(lang, c.title, c.titleEn)}
          ask=""
          url={`/literatur/gunun-vakasi#${c.date}`}
        />
      </div>
    </article>
  );
}

export async function DailyCase() {
  const lang = await getLang();
  const cases = allCases();
  if (cases.length === 0) return null;
  const [today, ...older] = cases;
  return (
    <section className="flex h-full flex-col rounded-2xl border border-violet-300 bg-gradient-to-br from-violet-100 to-fuchsia-50 p-6 shadow-md shadow-violet-900/5">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-700">{tx(lang, "Günün vakası", "Case of the day")}</p>
      <div className="mt-3 rounded-xl bg-white/80 p-4 shadow-sm ring-1 ring-violet-200">
        <CaseCard c={today} lang={lang} />
      </div>
      {older.length > 0 && (
        <Link href="/literatur/gunun-vakasi" className="mt-4 text-sm font-semibold text-violet-800 hover:underline">
          {tx(lang, "Önceki vakalar", "Previous cases")} ({older.length}) →
        </Link>
      )}
    </section>
  );
}
