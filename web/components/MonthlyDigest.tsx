import digest from "@/content/aylik-ozet.json";

// Literatür sayfasının sağ sütunu: ayda bir hazırlanan kısa özet.
// İçerik web/content/aylik-ozet.json dosyasından gelir; en yeni ay en üstte durur.
type Item = { category: string; title: string; summary: string; source: string; url: string };
type Issue = { month: string; title: string; intro?: string; items: Item[] };

const CATEGORY_STYLE: Record<string, string> = {
  Kılavuz: "bg-red-50 text-brand",
  Konsensüs: "bg-amber-50 text-amber-700",
  Kongre: "bg-white text-teal-700 ring-1 ring-teal-200",
  Değişiklik: "bg-emerald-50 text-emerald-700",
};

function IssueItems({ items }: { items: Item[] }) {
  return (
    <ul className="space-y-3">
      {items.map((it) => (
        <li key={it.title} className="rounded-xl bg-white/80 p-4 shadow-sm ring-1 ring-teal-100">
          <span className={`inline-block rounded px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${CATEGORY_STYLE[it.category] ?? "bg-slate-100 text-slate-600"}`}>
            {it.category}
          </span>
          <h3 className="mt-2 font-semibold leading-snug text-slate-900">{it.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">{it.summary}</p>
          <a href={it.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs font-semibold text-teal-700 hover:underline">
            {it.source} ↗
          </a>
        </li>
      ))}
    </ul>
  );
}

export function MonthlyDigest() {
  const issues = [...(digest.issues as Issue[])].sort((a, b) => b.month.localeCompare(a.month));
  if (issues.length === 0) return null;
  const [latest, ...older] = issues;
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-b from-teal-50 to-cyan-50/60 p-6 shadow-md shadow-teal-900/5">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">Aylık özet</p>
      <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
        Önemli gelişmeler <span className="text-teal-700">· {latest.title}</span>
      </h2>
      {latest.intro && <p className="mt-2 text-sm text-slate-600">{latest.intro}</p>}
      <div className="mt-5">
        <IssueItems items={latest.items} />
      </div>
      {older.length > 0 && (
        <div className="mt-6 space-y-2 border-t border-teal-200 pt-4">
          {older.map((iss) => (
            <details key={iss.month} className="group">
              <summary className="cursor-pointer text-sm font-semibold text-slate-700 hover:text-teal-700">{iss.title}</summary>
              <div className="mt-3">
                <IssueItems items={iss.items} />
              </div>
            </details>
          ))}
        </div>
      )}
    </section>
  );
}
