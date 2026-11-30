import Link from "next/link";
import type { Metadata } from "next";
import pinnedTrends from "@/content/trend-yayinlar.json";
import { TrendingPapers } from "@/components/TrendingPapers";
import { MonthlyDigest } from "@/components/MonthlyDigest";
import { DailyCase, allCases } from "@/components/DailyCase";
import { TOPICS, clinicPublications, latestCardiology, trendingCardiology, type Article } from "@/lib/pubmed";

export const metadata: Metadata = { title: "Güncel Literatür" };
// PubMed yanıtları 3 saat önbellekte kalır (lib/pubmed.ts).
export const revalidate = 86400;

async function safe(fn: () => Promise<Article[]>) {
  try {
    return { items: await fn(), error: false };
  } catch (e) {
    console.error(e);
    return { items: [] as Article[], error: true };
  }
}

function ArticleList({ items }: { items: Article[] }) {
  return (
    <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
      {items.map((a) => (
        <li key={a.pmid} className="p-4">
          <a href={a.url} target="_blank" rel="noopener noreferrer" className="font-medium hover:text-brand">
            {a.title}
          </a>
          <p className="mt-1 text-sm text-slate-500">
            <span className="font-medium text-slate-700">{a.journal}</span> · {a.date}
            {a.authors && <> · {a.authors}</>}
          </p>
        </li>
      ))}
    </ul>
  );
}

export default async function LiteraturePage({ searchParams }: { searchParams: Promise<{ konu?: string }> }) {
  const { konu = "tumu" } = await searchParams;
  const [latest, clinic, trending] = await Promise.all([
    safe(() => latestCardiology(konu)),
    safe(clinicPublications),
    safe(() => trendingCardiology()),
  ]);
  // Elle eklenen öne çıkan yayınlar (content/trend-yayinlar.json) her zaman şeridin başında
  const pinned: Article[] = pinnedTrends.pinned.map((p, i) => ({
    pmid: `pin-${i}`,
    title: p.title,
    journal: p.journal,
    date: "Öne çıkan",
    authors: "",
    url: `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(`"${p.title}"[ti]`)}`,
  }));
  const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9]/g, "");
  const pinnedKeys = new Set(pinned.map((p) => norm(p.title)));
  trending.items = [...pinned, ...trending.items.filter((a) => !pinnedKeys.has(norm(a.title)))];
  const hasCase = allCases().length > 0;
  const hasTrend = trending.items.length > 0;

  return (
    <div className="space-y-8">
      <div className="rounded-xl border border-teal-200 bg-gradient-to-r from-teal-100 via-cyan-50 to-transparent px-5 py-3">
        <h1 className="text-xl font-bold text-slate-900">Literatürden Güncel Gelişmeler</h1>
      </div>

      {(hasCase || hasTrend) && (
        <div className={hasCase && hasTrend ? "grid gap-6 lg:grid-cols-2 lg:items-stretch" : ""}>
          <DailyCase />
          <TrendingPapers items={trending.items} />
        </div>
      )}

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="order-2 space-y-8 lg:order-1">
          <section className="max-h-[75vh] overflow-y-auto rounded-2xl border border-slate-200 bg-slate-100 p-6 shadow-sm lg:max-h-[calc(100vh-6rem)]">
            <div className="sticky -top-6 z-10 -mx-6 -mt-6 mb-4 bg-slate-100 px-6 pb-3 pt-6">
            <h2 className="mb-4 text-xl font-semibold">Yeni yayınlar</h2>
            <nav className="flex flex-wrap gap-2 text-sm">
              {TOPICS.map((t) => (
                <Link
                  key={t.slug}
                  href={t.slug === "tumu" ? "/literatur" : `/literatur?konu=${t.slug}`}
                  className={`rounded-full border px-3 py-1 ${
                    t.slug === konu ? "border-brand bg-brand text-white" : "border-slate-300 bg-white hover:border-brand"
                  }`}
                >
                  {t.label}
                </Link>
              ))}
            </nav>
            </div>
            {latest.error ? (
              <p className="text-sm text-slate-500">PubMed'e şu an ulaşılamıyor, daha sonra tekrar deneyin.</p>
            ) : latest.items.length === 0 ? (
              <p className="text-sm text-slate-500">Bu konuda son 14 günde yayın bulunamadı.</p>
            ) : (
              <ArticleList items={latest.items} />
            )}
          </section>

          <section className="max-h-[60vh] overflow-y-auto rounded-2xl border border-slate-200 bg-slate-100 p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-semibold">NEÜ Tıp Fakültesinden yayınlar</h2>
            {clinic.error ? (
              <p className="text-sm text-slate-500">PubMed'e şu an ulaşılamıyor.</p>
            ) : clinic.items.length === 0 ? (
              <p className="text-sm text-slate-500">Henüz yayın bulunamadı.</p>
            ) : (
              <ArticleList items={clinic.items} />
            )}
          </section>
        </div>

        <aside className="order-1 lg:order-2 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
          <MonthlyDigest />
        </aside>
      </div>

      <p className="text-xs text-slate-500">
        Kaynak: PubMed (NCBI). Başlıklar ve künyeler bilgilendirme amaçlıdır; makalelerin tamamı ilgili dergide yer alır.
      </p>
    </div>
  );
}
