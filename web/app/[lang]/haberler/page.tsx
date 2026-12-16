import Link from "@/components/LocalLink";
import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { visibleNews } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { getLang } from "@/lib/lang";
import { pick, tx } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "Haberler", "News") };
}

export default async function NewsPage() {
  const lang = await getLang();
  return (
    <>
      <PageTitle tone="amber" title={tx(lang, "Klinik Haberleri", "Clinic News")} desc={tx(lang, "Kliniğimizden duyurular ve gelişmeler.", "Announcements and updates from our clinic.")} />
      <div className="space-y-4">
        {visibleNews.map((n) => (
          <article key={n.slug} className="rounded-xl border border-amber-200 bg-gradient-to-br from-white to-amber-100/80 p-5">
            <p className="text-sm text-slate-500">{formatDate(n.date, lang)}</p>
            <h2 className="mt-1 text-lg font-semibold">
              <Link href={`/haberler/${n.slug}`} className="hover:text-brand">{pick(lang, n.title, n.titleEn)}</Link>
            </h2>
            <p className="mt-1 text-slate-600">{pick(lang, n.summary, n.summaryEn)}</p>
          </article>
        ))}
      </div>
    </>
  );
}
