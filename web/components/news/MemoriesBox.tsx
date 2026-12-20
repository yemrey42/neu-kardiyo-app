import Image from "next/image";
import Link from "@/components/LocalLink";
import { allPosts, photoUrl, POST_SECTIONS, MEMORIES_SLUG } from "@/lib/newsPosts";
import { news } from "@/lib/content";
import { trainingMedia } from "@/lib/trainingMedia";
import { getLang } from "@/lib/lang";
import { pick, tx } from "@/lib/i18n";

// "Kliniğimizden anılar" kutusu: haberlerin yanında, kendi renginde. Panelden bölümlere eklenen
// paylaşımların son fotoğraflarını gösterir; tıklayınca anılar sayfası açılır.
export async function MemoriesBox() {
  const [posts, training, lang] = await Promise.all([allPosts(), trainingMedia(), getLang()]);
  const item = news.find((n) => n.slug === MEMORIES_SLUG);
  const href = `/haberler/${MEMORIES_SLUG}`;
  const memories = posts.filter((p) => p.kategori !== "haber");
  const photos = [
    ...memories.flatMap((p) => p.images.map((i) => ({ src: photoUrl(i.path), alt: p.title, anchor: `#${p.kategori}` }))),
    ...training.photos.map((p) => ({ src: p.src, alt: p.title, anchor: "#egitim" })),
  ].slice(0, 6);
  const sections = POST_SECTIONS.filter((s) => s.key !== "haber" && memories.some((p) => p.kategori === s.key));

  return (
    <div className="flex h-full flex-col rounded-2xl border border-fuchsia-200 bg-gradient-to-br from-fuchsia-100 via-pink-50 to-white p-6 shadow-sm">
      <span aria-hidden className="block h-1 w-10 rounded-full bg-fuchsia-500" />
      <h2 className="mt-3 text-2xl font-bold tracking-tight">
        <Link href={href} className="hover:text-fuchsia-800">{tx(lang, "Kliniğimizden anılar", "Memories from our clinic")}</Link>
      </h2>
      {item && <p className="mt-2 text-slate-600">{pick(lang, item.summary, item.summaryEn)}</p>}
      {photos.length > 0 && (
        <div className="mt-4 grid grid-cols-3 gap-2">
          {photos.map((p) => (
            <Link key={p.src} href={`${href}${p.anchor}`} className="group relative aspect-square overflow-hidden rounded-lg bg-fuchsia-100">
              <Image src={p.src} alt={p.alt} fill sizes="(min-width: 1024px) 120px, 30vw" className="object-cover transition group-hover:scale-105" />
            </Link>
          ))}
        </div>
      )}
      {sections.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {sections.map((s) => (
            <Link key={s.key} href={`${href}#${s.key}`} className="rounded-full bg-white/80 px-3 py-1 text-xs font-medium text-fuchsia-900 ring-1 ring-fuchsia-200 hover:bg-fuchsia-100">
              {pick(lang, s.label, s.labelEn)}
            </Link>
          ))}
        </div>
      )}
      <Link href={href} className="mt-auto pt-5 text-sm font-semibold text-fuchsia-800 hover:underline">
        {tx(lang, "Tümünü gör →", "See all →")}
      </Link>
    </div>
  );
}
