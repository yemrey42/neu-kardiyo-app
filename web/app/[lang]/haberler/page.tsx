import Link from "@/components/LocalLink";
import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import Image from "next/image";
import { allNews } from "@/lib/newsPosts";
import { formatDate } from "@/lib/format";
import { getLang } from "@/lib/lang";
import { pick, tx } from "@/lib/i18n";
import { MemoriesBox } from "@/components/news/MemoriesBox";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "Haberler", "News") };
}

export const revalidate = 300;

export default async function NewsPage() {
  const [lang, news] = await Promise.all([getLang(), allNews()]);
  return (
    <>
      <PageTitle tone="amber" title={tx(lang, "Klinik Haberleri", "Clinic News")} desc={tx(lang, "Kliniğimizden duyurular ve gelişmeler.", "Announcements and updates from our clinic.")} />
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <aside className="lg:sticky lg:top-24">
        <MemoriesBox />
      </aside>
      <div className="space-y-4">
        {news.map((n) => (
          <article key={n.slug} className="flex gap-4 rounded-xl border border-amber-200 bg-gradient-to-br from-white to-amber-100/80 p-5">
            {n.cover && (
              <Link href={`/haberler/${n.slug}`} className="shrink-0">
                <Image src={n.cover} alt="" width={160} height={120} className="h-20 w-28 rounded-lg object-cover sm:h-24 sm:w-32" />
              </Link>
            )}
            <div className="min-w-0">
            <p className="text-sm text-slate-500">{formatDate(n.date, lang)}</p>
            <h2 className="mt-1 text-lg font-semibold">
              <Link href={`/haberler/${n.slug}`} className="hover:text-brand">{pick(lang, n.title, n.titleEn)}</Link>
            </h2>
            <p className="mt-1 text-slate-600">{pick(lang, n.summary, n.summaryEn)}</p>
            </div>
          </article>
        ))}
      </div>
      </div>
    </>
  );
}
