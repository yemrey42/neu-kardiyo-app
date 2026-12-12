import Link from "next/link";
import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import Image from "next/image";
import { allNews } from "@/lib/newsPosts";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Haberler" };

export const revalidate = 300;

export default async function NewsPage() {
  const news = await allNews();
  return (
    <>
      <PageTitle tone="amber" title="Klinik Haberleri" desc="Kliniğimizden duyurular ve gelişmeler." />
      <div className="space-y-4">
        {news.map((n) => (
          <article key={n.slug} className="flex gap-4 rounded-xl border border-amber-200 bg-gradient-to-br from-white to-amber-100/80 p-5">
            {n.cover && (
              <Link href={`/haberler/${n.slug}`} className="shrink-0">
                <Image src={n.cover} alt="" width={160} height={120} className="h-20 w-28 rounded-lg object-cover sm:h-24 sm:w-32" />
              </Link>
            )}
            <div className="min-w-0">
            <p className="text-sm text-slate-500">{formatDate(n.date)}</p>
            <h2 className="mt-1 text-lg font-semibold">
              <Link href={`/haberler/${n.slug}`} className="hover:text-brand">{n.title}</Link>
            </h2>
            <p className="mt-1 text-slate-600">{n.summary}</p>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
