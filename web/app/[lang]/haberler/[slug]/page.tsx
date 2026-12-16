import { notFound } from "next/navigation";
import Link from "@/components/LocalLink";
import { news } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { TrainingArchive } from "@/components/news/TrainingArchive";
import type { Metadata } from "next";
import { getLang } from "@/lib/lang";
import { pick, tx } from "@/lib/i18n";

export function generateStaticParams() {
  return news.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const item = news.find((n) => n.slug === slug);
  return item ? { title: pick(await getLang(), item.title, item.titleEn) } : {};
}

export default async function NewsDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = news.find((n) => n.slug === slug);
  if (!item) notFound();
  const lang = await getLang();
  return (
    <article className={item.slug === "haftalik-egitim-programi" ? "max-w-5xl" : "max-w-3xl"}>
      <Link href="/haberler" className="text-sm text-brand">{tx(lang, "← Tüm haberler", "← All news")}</Link>
      <h1 className="mt-4 text-3xl font-bold">{pick(lang, item.title, item.titleEn)}</h1>
      <p className="mt-1 text-sm text-slate-500">{formatDate(item.date, lang)}</p>
      <p className="mt-6 max-w-3xl leading-relaxed">{pick(lang, item.body, item.bodyEn)}</p>
      {item.links && (
        <div className="mt-6 flex flex-wrap gap-3">
          {item.links.map((l) => (
            <Link key={l.href} href={l.href}
              className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-90">
              {pick(lang, l.label, l.labelEn)} →
            </Link>
          ))}
        </div>
      )}
      {item.slug === "haftalik-egitim-programi" && <TrainingArchive />}
    </article>
  );
}
