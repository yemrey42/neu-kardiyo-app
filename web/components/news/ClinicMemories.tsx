import { PhotoMasonry } from "@/components/PhotoMasonry";
import { TrainingArchive } from "@/components/news/TrainingArchive";
import Link from "@/components/LocalLink";
import { allPosts, photoUrl, MEMORY_SECTIONS, type NewsPost, type PostKategori } from "@/lib/newsPosts";
import { formatDate } from "@/lib/format";
import { trainingMedia } from "@/lib/trainingMedia";
import { getLang } from "@/lib/lang";
import { pick } from "@/lib/i18n";

export const postPhotos = (p: NewsPost) =>
  p.images.map((i) => ({ src: photoUrl(i.path), title: p.title, ratio: i.w && i.h ? i.w / i.h : undefined }));

// "Kliniğimizden anılar": Haber Yönetimi'nden bölümlere (anjiyo, servis, KYB, eko, aritmi, eğitim) eklenen
// paylaşımlar + eğitim arşivi klasöründeki sunum ve fotoğraflar. Boş bölüm gösterilmez.
export async function ClinicMemories({ only }: { only?: PostKategori } = {}) {
  const [posts, training, lang] = await Promise.all([allPosts(), trainingMedia(), getLang()]);
  const all = MEMORY_SECTIONS.map((s) => ({ ...s, posts: posts.filter((p) => p.kategori === s.key) }))
    .filter((s) => s.posts.length > 0 || (s.key === "egitim" && (training.photos.length > 0 || training.presentations.length > 0)));
  const sections = only ? all.filter((s) => s.key === only) : all;
  if (!sections.length) return null;
  const chip = "rounded-full px-3 py-1 text-sm font-medium";
  return (
    <div className="mt-8">
      {all.length > 1 && (
        <nav className="flex flex-wrap gap-2">
          {all.map((s) =>
            only ? (
              <Link key={s.key} href={`/haberler/${s.key}`}
                className={`${chip} ${s.key === only ? "bg-amber-500 text-white" : "bg-amber-100 text-amber-900 hover:bg-amber-200"}`}>
                {pick(lang, s.label, s.labelEn)}
              </Link>
            ) : (
              <a key={s.key} href={`#${s.key}`} className={`${chip} bg-amber-100 text-amber-900 hover:bg-amber-200`}>
                {pick(lang, s.label, s.labelEn)}
              </a>
            ),
          )}
        </nav>
      )}
      <div className="mt-8 space-y-12">
        {sections.map((s) => (
          <section key={s.key} id={s.key} className="scroll-mt-24">
            {!only && (
              <>
                <span aria-hidden className="block h-1 w-10 rounded-full bg-amber-500" />
                <h2 className="mt-3 text-2xl font-bold tracking-tight">{pick(lang, s.label, s.labelEn)}</h2>
              </>
            )}
            <div className="mt-4 space-y-8">
              {s.posts.map((p) => (
                <article key={p.id}>
                  <p className="text-xs text-slate-500">{formatDate(p.published_at, lang)}</p>
                  <h3 className="text-lg font-semibold">{p.title}</h3>
                  {p.body && <p className="mt-1 max-w-3xl whitespace-pre-line text-slate-700">{p.body}</p>}
                  {p.images.length > 0 && <PhotoMasonry photos={postPhotos(p)} />}
                </article>
              ))}
            </div>
            {s.key === "egitim" && <TrainingArchive />}
          </section>
        ))}
      </div>
    </div>
  );
}
