import type { Metadata } from "next";
import Link from "@/components/LocalLink";
import { allNews } from "@/lib/newsPosts";
import { formatDate } from "@/lib/format";
import { Hero } from "@/components/home/Hero";
import { ModuleStory } from "@/components/home/ModuleStory";
import { Reveal } from "@/components/home/Reveal";
import { PhotoStrip } from "@/components/home/PhotoStrip";
import { MemoriesBox } from "@/components/news/MemoriesBox";
import { getLang } from "@/lib/lang";
import { pick, tx } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "Kliniğimiz", "Our Clinic") };
}
export const revalidate = 300;

// Videolu tanıtım sayfası (2026-12-31'e kadar ana sayfaydı).
export default async function ClinicPage() {
  const [lang, news] = await Promise.all([getLang(), allNews()]);
  return (
    <div>
      <Hero />

      <section className="relative mx-[calc(50%-50vw)] overflow-hidden bg-gradient-to-br from-teal-100 via-sky-50 to-rose-50 py-24 text-center">
        <div aria-hidden className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-teal-300/40 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-rose-300/40 blur-3xl" />
        <Reveal>
          <h2 className="relative mx-auto max-w-3xl px-6 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            {tx(lang, "Kliniğimizin bilgisi, ekibimiz ve öğrencilerimiz için tek adreste.", "Our clinic's knowledge, in one place for our team and our students.")}
          </h2>
        </Reveal>
      </section>

      <ModuleStory />

      <section className="grid gap-8 py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <Reveal className="h-full">
          <MemoriesBox />
        </Reveal>
        <div>
        <Reveal>
          <div className="mb-8 flex items-end justify-between">
            <div>
              <span aria-hidden className="block h-1 w-10 rounded-full bg-amber-500" />
              <h2 className="mt-3 text-3xl font-bold tracking-tight">{tx(lang, "Klinikten haberler", "News from the clinic")}</h2>
            </div>
            <Link href="/haberler" className="text-sm font-semibold text-brand hover:underline">{tx(lang, "Tümü →", "All →")}</Link>
          </div>
        </Reveal>
        <div className="grid gap-6 md:grid-cols-2">
          {news.slice(0, 4).map((n, i) => (
            <Reveal key={n.slug} delay={i * 0.1}>
              <Link href={`/haberler/${n.slug}`}
                className="block rounded-2xl border border-amber-200 bg-gradient-to-br from-white to-amber-100/80 p-6 shadow-sm transition hover:-translate-y-1 hover:border-amber-300 hover:shadow-md">
                <p className="text-sm text-slate-500">{formatDate(n.date, lang)}</p>
                <h3 className="mt-2 text-xl font-semibold">{pick(lang, n.title, n.titleEn)}</h3>
                <p className="mt-2 text-slate-600">{pick(lang, n.summary, n.summaryEn)}</p>
              </Link>
            </Reveal>
          ))}
        </div>
        </div>
      </section>

      <PhotoStrip />
    </div>
  );
}
