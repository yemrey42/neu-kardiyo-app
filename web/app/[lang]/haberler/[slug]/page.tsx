import { notFound } from "next/navigation";
import Link from "@/components/LocalLink";
import { news } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { photoUrl, postById, MEMORIES_SLUG as MEMORIES, MEMORY_SECTIONS, memorySection } from "@/lib/newsPosts";
import { ImageShare } from "@/components/news/ImageShare";
import { PhotoMasonry } from "@/components/PhotoMasonry";
import { ClinicMemories, postPhotos } from "@/components/news/ClinicMemories";
import type { Metadata } from "next";
import { getLang } from "@/lib/lang";
import { pick, tx } from "@/lib/i18n";

export const revalidate = 300;

export function generateStaticParams() {
  return [...news.map((n) => ({ slug: n.slug })), ...MEMORY_SECTIONS.map((s) => ({ slug: s.key }))];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const item = news.find((n) => n.slug === slug);
  if (item) return { title: pick(await getLang(), item.title, item.titleEn) };
  const sec = memorySection(slug);
  if (sec) return { title: pick(await getLang(), sec.label, sec.labelEn) };
  const post = await postById(slug);
  return post ? { title: post.title } : {};
}

export default async function NewsDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lang = await getLang();
  const back = <Link href="/haberler" className="text-sm text-brand">{tx(lang, "← Tüm haberler", "← All news")}</Link>;
  const item = news.find((n) => n.slug === slug);
  const memories = news.find((n) => n.slug === MEMORIES);
  // Anı bölümü sayfası: /haberler/anjiyo …
  const sec = memorySection(slug);
  if (sec && memories) {
    const title = pick(lang, sec.label, sec.labelEn);
    return (
      <article className="max-w-5xl">
        <Link href={`/haberler/${MEMORIES}`} className="text-sm text-brand">← {pick(lang, memories.title, memories.titleEn)}</Link>
        <h1 className="mt-4 text-3xl font-bold">{title}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <ImageShare path={`/haberler/${sec.key}`} title={`${pick(lang, memories.title, memories.titleEn)}: ${title}`} summary={pick(lang, memories.summary, memories.summaryEn)} />
        </div>
        <ClinicMemories only={sec.key} />
      </article>
    );
  }
  if (item) {
    return (
      <article className={item.slug === MEMORIES ? "max-w-5xl" : "max-w-3xl"}>
        {back}
        <h1 className="mt-4 text-3xl font-bold">{pick(lang, item.title, item.titleEn)}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          {item.slug !== MEMORIES && <p className="text-sm text-slate-500">{formatDate(item.date, lang)}</p>}
          <ImageShare
            path={`/haberler/${item.slug}`}
            title={pick(lang, item.title, item.titleEn)}
            summary={pick(lang, item.summary, item.summaryEn)}
            date={item.slug !== MEMORIES ? formatDate(item.date, lang) : undefined}
          />
        </div>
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
        {item.slug === MEMORIES && <ClinicMemories />}
      </article>
    );
  }
  // Haber Yönetimi'nden eklenen haber
  const post = await postById(slug);
  if (!post || post.kategori !== "haber") notFound();
  return (
    <article className="max-w-4xl">
      {back}
      <h1 className="mt-4 text-3xl font-bold">{post.title}</h1>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <p className="text-sm text-slate-500">{formatDate(post.published_at, lang)}</p>
        <ImageShare
          path={`/haberler/${post.id}`}
          title={post.title}
          summary={post.summary || post.body.slice(0, 220)}
          date={formatDate(post.published_at, lang)}
          image={post.images[0] ? photoUrl(post.images[0].path) : undefined}
        />
      </div>
      {post.summary && <p className="mt-4 max-w-3xl text-lg text-slate-700">{post.summary}</p>}
      {post.body && <p className="mt-4 max-w-3xl whitespace-pre-line leading-relaxed">{post.body}</p>}
      {post.images.length > 0 && <PhotoMasonry photos={postPhotos(post)} />}
    </article>
  );
}
