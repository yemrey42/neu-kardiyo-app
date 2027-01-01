import Link from "@/components/LocalLink";
import review from "@/content/yil-ozeti.json";
import { ShareButton } from "@/components/ShareButton";
import { pick, tx, type Lang } from "@/lib/i18n";
import { HeartBalloon } from "./HeartBalloon";
import { OpenBalloonButton } from "./OpenBalloonButton";
import { CARD_ID } from "./events";

// Yıl özeti: content/yil-ozeti.json. Kalp balonunda kısa başlıklar, arşiv sayfasında tam metin görünür.
// popupUntil geçince balon kendiliğinden açılmaz; kart ve tam metin kalır.
type YearItem = {
  topic: string; topicEn: string;
  short: string; shortEn: string;
  title: string; titleEn: string;
  summary: string; summaryEn: string;
  links: { label: string; labelEn?: string; url: string }[];
};
export const yearReview = review as Omit<typeof review, "items"> & { items: YearItem[] };
const PAGE = `/literatur/aylik-ozet#${yearReview.id}`;

export function YearBalloon({ lang }: { lang: Lang }) {
  return (
    <HeartBalloon
      title={pick(lang, yearReview.title, yearReview.titleEn)}
      subtitle={pick(lang, yearReview.subtitle, yearReview.subtitleEn)}
      items={yearReview.items.map((it) => ({ topic: pick(lang, it.topic, it.topicEn), text: pick(lang, it.short, it.shortEn) }))}
      until={yearReview.popupUntil}
      href={PAGE}
    />
  );
}

/** Aylık özet kutusunun başındaki kart; balon kapanınca buraya uçar. */
export function YearCard({ lang }: { lang: Lang }) {
  return (
    <div id={CARD_ID} className="mb-6 flex items-center gap-4 rounded-xl border border-rose-200 bg-gradient-to-r from-rose-100 to-white p-4 shadow-sm">
      <svg viewBox="0 0 100 92" className="h-12 w-12 shrink-0" aria-hidden>
        <path d="M50 90C20 66 4 48 4 28 4 13 15 3 28 3c9 0 17 5 22 13C55 8 63 3 72 3c13 0 24 10 24 25 0 20-16 38-46 62Z" fill="#c81e3a" />
        <ellipse cx="25" cy="22" rx="8" ry="5" transform="rotate(-35 25 22)" fill="#fff" opacity=".45" />
      </svg>
      <div className="min-w-0">
        <p className="text-lg font-bold leading-tight text-slate-900">{pick(lang, yearReview.title, yearReview.titleEn)}</p>
        <p className="text-sm text-slate-600">{pick(lang, yearReview.subtitle, yearReview.subtitleEn)}</p>
        <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
          <Link href={PAGE} className="text-brand hover:underline">{tx(lang, "Özetin tamamı →", "Full review →")}</Link>
          <OpenBalloonButton className="text-slate-600 hover:text-brand hover:underline">{tx(lang, "Balonu aç", "Open the balloon")}</OpenBalloonButton>
        </p>
      </div>
    </div>
  );
}

/** Arşiv sayfasındaki tam metin. */
export function YearSection({ lang }: { lang: Lang }) {
  const title = pick(lang, yearReview.title, yearReview.titleEn);
  return (
    <section id={yearReview.id} className="scroll-mt-24 rounded-2xl border border-rose-300 bg-gradient-to-b from-rose-100 to-orange-50 p-6">
      <h2 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h2>
      <p className="mt-1 text-sm text-slate-600">{pick(lang, yearReview.intro, yearReview.introEn)}</p>
      <ol className="mt-5 space-y-3">
        {yearReview.items.map((it, i) => (
          <li key={it.title} id={`${yearReview.id}-${i + 1}`} className="scroll-mt-24 rounded-xl bg-white/85 p-4 shadow-sm ring-1 ring-rose-200">
            <p className="text-sm font-semibold text-brand">{i + 1}. {pick(lang, it.topic, it.topicEn)}</p>
            <h3 className="mt-1 font-semibold leading-snug text-slate-900">{pick(lang, it.title, it.titleEn)}</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{pick(lang, it.summary, it.summaryEn)}</p>
            <div className="mt-2 flex items-end justify-between gap-3">
              <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold">
                {it.links.map((l) => (
                  <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">
                    {pick(lang, l.label, l.labelEn)} ↗
                  </a>
                ))}
              </p>
              <ShareButton
                title={pick(lang, it.title, it.titleEn)}
                heading={`🫀 ${tx(lang, "NEÜ Kardiyoloji", "NEU Cardiology")} – ${title}`}
                snippet={pick(lang, it.title, it.titleEn)}
                url={`/literatur/aylik-ozet#${yearReview.id}-${i + 1}`}
                ask=""
              />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
