import digest from "@/content/aylik-ozet.json";

// Literatür sayfasının sağ sütunu: ayda bir hazırlanan kısa özet.
// İçerik web/content/aylik-ozet.json dosyasından gelir; en yeni ay en üstte durur.
type Item = { category: string; title: string; summary: string; source: string; url: string };
type Issue = { month: string; title: string; intro?: string; items: Item[] };

const CATEGORY_STYLE: Record<string, string> = {
  Kılavuz: "bg-red-50 text-brand",
  Konsensüs: "bg-amber-50 text-amber-700",
  Kongre: "bg-sky-50 text-sky-700",
  Değişiklik: "bg-emerald-50 text-emerald-700",
};

function IssueItems({ items }: { items: Item[] }) {
  return (
    <ul className="space-y-4">
      {items.map((it) => (
        <li key={it.title} className="border-t border-slate-100 pt-4 first:border-0 first:pt-0">
          <span className={`inline-block rounded px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${CATEGORY_STYLE[it.category] ?? "bg-slate-100 text-slate-600"}`}>
            {it.category}
          </span>
          <h3 className="mt-1.5 text-sm font-semibold leading-snug">{it.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">{it.summary}</p>
          <a href={it.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-xs font-medium text-brand hover:underline">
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
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand">Aylık özet</p>
      <h2 className="mt-1 text-xl font-semibold">Önemli gelişmeler · {latest.title}</h2>
      {latest.intro && <p className="mt-1 text-sm text-slate-500">{latest.intro}</p>}
      <div className="mt-5">
        <IssueItems items={latest.items} />
      </div>
      {older.length > 0 && (
        <div className="mt-6 space-y-2 border-t border-slate-200 pt-4">
          {older.map((iss) => (
            <details key={iss.month} className="group">
              <summary className="cursor-pointer text-sm font-semibold text-slate-700 hover:text-brand">{iss.title}</summary>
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
