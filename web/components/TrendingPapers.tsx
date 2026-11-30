import type { Article } from "@/lib/pubmed";

// "Kardiyolojide trend yayınlar": büyük dergilerin güncel kardiyoloji yayınları, sağa doğru akan şerit.
const SHORT: Record<string, string> = {
  "N Engl J Med": "NEJM",
  "J Am Coll Cardiol": "JACC",
  "Eur Heart J": "Eur Heart J",
  "JAMA Cardiol": "JAMA Cardiology",
};

export function TrendingPapers({ items }: { items: Article[] }) {
  if (items.length === 0) return null;
  const loop = [...items, ...items];
  return (
    <section className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50 to-orange-50 py-6 shadow-md shadow-rose-900/5">
      <p className="px-6 text-xs font-semibold uppercase tracking-[0.2em] text-brand">Kardiyolojide trend yayınlar</p>
      <div className="relative mt-4 flex flex-1 items-center overflow-hidden">
        <div className="trend-strip flex w-max gap-4 px-2" style={{ animationDuration: `${items.length * 6}s` }}>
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
        <div className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-rose-50" aria-hidden />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-orange-50" aria-hidden />
      </div>
    </section>
  );
}
