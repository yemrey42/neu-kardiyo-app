import Link from "@/components/LocalLink";
import type { Metadata } from "next";
import { TrendingPapers } from "@/components/TrendingPapers";
import { MonthlyDigest } from "@/components/MonthlyDigest";
import { YearBalloon } from "@/components/yil-ozeti/YearReview";
import { DailyCase } from "@/components/DailyCase";
import { TOPICS, latestCardiology, trendingCardiology, type Article } from "@/lib/pubmed";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "Güncel Literatür", "Current Literature") };
}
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
  const lang = await getLang();
  const [latest, trending] = await Promise.all([
    safe(() => latestCardiology(konu)),
    safe(() => trendingCardiology()),
  ]);

  return (
    <div className="space-y-8">
      <YearBalloon lang={lang} />
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal-200 bg-gradient-to-r from-teal-100 via-cyan-50 to-transparent px-5 py-3">
        <h1 className="text-xl font-bold text-slate-900">{tx(lang, "Literatürden Güncel Gelişmeler", "Latest from the Literature")}</h1>
        <Link
          href="/literatur/klinigimizin-yayinlari"
          className="rounded-full border border-teal-300 bg-white px-4 py-1.5 text-sm font-semibold text-teal-800 shadow-sm transition hover:scale-105 hover:border-brand hover:text-brand"
        >
          {tx(lang, "Kliniğimizin yer aldığı yayınlar →", "Publications from our clinic →")}
        </Link>
      </div>

      <DailyCase />

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="order-2 space-y-8 lg:order-1">
          {/* key: konu değişince yalnızca liste başa döner; sayfa yerinde kalır */}
          <section key={konu} className="max-h-[75vh] overflow-y-auto rounded-2xl border border-slate-200 bg-slate-100 p-6 shadow-sm lg:max-h-[calc(100vh-6rem)]">
            <div className="sticky -top-6 z-10 -mx-6 -mt-6 mb-4 bg-slate-100 px-6 pb-3 pt-6">
            <h2 className="mb-4 text-xl font-semibold">{tx(lang, "Yeni yayınlar", "New publications")}</h2>
            <nav className="flex flex-wrap gap-2 text-sm">
              {TOPICS.map((t) => (
                <Link
                  key={t.slug}
                  href={t.slug === "tumu" ? "/literatur" : `/literatur?konu=${t.slug}`}
                  scroll={false}
                  className={`rounded-full border px-3 py-1 ${
                    t.slug === konu ? "border-brand bg-brand text-white" : "border-slate-300 bg-white hover:border-brand"
                  }`}
                >
                  {lang === "en" ? t.labelEn : t.label}
                </Link>
              ))}
            </nav>
            </div>
            {latest.error ? (
              <p className="text-sm text-slate-500">{tx(lang, "PubMed'e şu an ulaşılamıyor, daha sonra tekrar deneyin.", "PubMed cannot be reached right now; please try again later.")}</p>
            ) : latest.items.length === 0 ? (
              <p className="text-sm text-slate-500">{tx(lang, "Bu konuda son 14 günde yayın bulunamadı.", "No publications on this topic in the last 14 days.")}</p>
            ) : (
              <ArticleList items={latest.items} />
            )}
          </section>
        </div>

        <aside className="order-1 min-w-0 lg:order-2">
          <div className="max-h-[70vh] overflow-y-auto rounded-2xl lg:max-h-[calc(100vh-22rem)] lg:min-h-[24rem]">
            <MonthlyDigest />
          </div>
          <div className="mt-6">
            <TrendingPapers items={trending.items} />
          </div>
        </aside>
      </div>

      <p className="text-xs text-slate-500">
        {tx(lang, "Kaynak: PubMed (NCBI). Başlıklar ve künyeler bilgilendirme amaçlıdır; makalelerin tamamı ilgili dergide yer alır.", "Source: PubMed (NCBI). Titles and citations are for information only; full articles are available in the respective journals.")}
      </p>
    </div>
  );
}
