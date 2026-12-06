import Link from "next/link";
import data from "@/content/gunun-vakasi.json";
import { ShareButton } from "@/components/ShareButton";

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
};

export function allCases(): DailyCaseItem[] {
  return [...(data.cases as DailyCaseItem[])].sort((a, b) => b.date.localeCompare(a.date));
}

export function formatCaseDate(d: string) {
  const dt = new Date(`${d}T12:00:00`);
  return Number.isNaN(dt.getTime()) ? d : dt.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
}

export function CaseCard({ c, large = false }: { c: DailyCaseItem; large?: boolean }) {
  return (
    <article id={c.date} className="scroll-mt-24">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded bg-white px-1.5 py-0.5 font-semibold uppercase tracking-wide text-violet-700 ring-1 ring-violet-200">{c.modality}</span>
        <span className="text-slate-500">{formatCaseDate(c.date)}</span>
        {c.video && <span className="text-violet-700">▶ video</span>}
      </div>
      <h3 className={`mt-2 font-semibold leading-snug text-slate-900 ${large ? "text-lg" : ""}`}>{c.title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-slate-600">{c.summary}</p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <a href={c.url} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-violet-700 hover:underline">
          {c.source} ↗
        </a>
        <ShareButton
          title="Günün Vakası"
          heading={`🫀 NEÜ Kardiyoloji – Günün Vakası (${formatCaseDate(c.date)})`}
          snippet={c.title}
          ask=""
          url={`/literatur/gunun-vakasi#${c.date}`}
        />
      </div>
    </article>
  );
}

export function DailyCase() {
  const cases = allCases();
  if (cases.length === 0) return null;
  const [today, ...older] = cases;
  return (
    <section className="flex h-full flex-col rounded-2xl border border-violet-300 bg-gradient-to-br from-violet-100 to-fuchsia-50 p-6 shadow-md shadow-violet-900/5">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-700">Günün vakası</p>
      <div className="mt-3 rounded-xl bg-white/80 p-4 shadow-sm ring-1 ring-violet-200">
        <CaseCard c={today} />
      </div>
      {older.length > 0 && (
        <Link href="/literatur/gunun-vakasi" className="mt-4 text-sm font-semibold text-violet-800 hover:underline">
          Önceki vakalar ({older.length}) →
        </Link>
      )}
    </section>
  );
}
