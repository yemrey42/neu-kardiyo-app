import { notFound } from "next/navigation";
import Link from "next/link";
import { news } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { postById } from "@/lib/newsPosts";
import { PhotoMasonry } from "@/components/PhotoMasonry";
import { ClinicMemories, postPhotos } from "@/components/news/ClinicMemories";

export const revalidate = 300;

export function generateStaticParams() {
  return news.map((n) => ({ slug: n.slug }));
}

const MEMORIES = "haftalik-egitim-programi";

export default async function NewsDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = news.find((n) => n.slug === slug);
  if (item) {
    return (
      <article className={item.slug === MEMORIES ? "max-w-5xl" : "max-w-3xl"}>
        <Link href="/haberler" className="text-sm text-brand">← Tüm haberler</Link>
        <h1 className="mt-4 text-3xl font-bold">{item.title}</h1>
        {item.slug !== MEMORIES && <p className="mt-1 text-sm text-slate-500">{formatDate(item.date)}</p>}
        <p className="mt-6 max-w-3xl leading-relaxed">{item.body}</p>
        {item.slug === MEMORIES && <ClinicMemories />}
      </article>
    );
  }
  // Haber Yönetimi'nden eklenen haber
  const post = await postById(slug);
  if (!post || post.kategori !== "haber") notFound();
  return (
    <article className="max-w-4xl">
      <Link href="/haberler" className="text-sm text-brand">← Tüm haberler</Link>
      <h1 className="mt-4 text-3xl font-bold">{post.title}</h1>
      <p className="mt-1 text-sm text-slate-500">{formatDate(post.published_at)}</p>
      {post.summary && <p className="mt-4 max-w-3xl text-lg text-slate-700">{post.summary}</p>}
      {post.body && <p className="mt-4 max-w-3xl whitespace-pre-line leading-relaxed">{post.body}</p>}
      {post.images.length > 0 && <PhotoMasonry photos={postPhotos(post)} />}
    </article>
  );
}
