import Link from "next/link";
import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { MonthlyDigest } from "@/components/MonthlyDigest";
import { DailyCase, allCases } from "@/components/DailyCase";
import { TOPICS, clinicPublications, latestCardiology, type Article } from "@/lib/pubmed";

export const metadata: Metadata = { title: "Güncel Literatür" };
// Sayfa günde bir kez yeniden oluşturulur; PubMed yanıtları da 24 saat önbellekte kalır.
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
  const [latest, clinic] = await Promise.all([safe(() => latestCardiology(konu)), safe(clinicPublications)]);

  return (
    <div className="space-y-12">
      <div className={allCases().length ? "grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-stretch" : ""}>
        <PageTitle tone="teal" flush={allCases().length > 0}
          title="Literatürden Güncel Gelişmeler"
          desc="Önde gelen kardiyoloji dergilerinde son 14 günde yayımlanan makaleler PubMed'den her gün otomatik güncellenir."
        />
        <DailyCase />
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="order-2 space-y-12 lg:order-1">
          <section>
            <h2 className="mb-4 text-xl font-semibold">Yeni yayınlar</h2>
            <nav className="mb-4 flex flex-wrap gap-2 text-sm">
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
            {latest.error ? (
              <p className="text-sm text-slate-500">PubMed'e şu an ulaşılamıyor, daha sonra tekrar deneyin.</p>
            ) : latest.items.length === 0 ? (
              <p className="text-sm text-slate-500">Bu konuda son 14 günde yayın bulunamadı.</p>
            ) : (
              <ArticleList items={latest.items} />
            )}
          </section>

          <section>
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
