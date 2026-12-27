import Link from "@/components/LocalLink";
import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { currentUserEmail } from "@/lib/supabaseServer";
import { topStreaks } from "@/lib/streakBoard";
import { StreakLeaders } from "@/components/StreakLeaders";
import { StudyArt } from "@/components/StudyArt";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "Asistan Odası", "Residents' Room") };
}

const sections = [
  {
    href: "/asistan/soru-bankasi",
    art: "soru-bankasi",
    title: "Teorik Soru Bankası",
    titleEn: "Theory Question Bank",
    tint: "border-violet-200 to-violet-100/80 hover:border-violet-300",
  },
  {
    href: "/asistan/doppler",
    art: "doppler",
    locked: true,
    title: "Doppler Hemodinami",
    titleEn: "Doppler Haemodynamics",
    tint: "border-sky-200 to-sky-100/80 hover:border-sky-300",
  },
  {
    href: "/asistan/vakalar",
    art: "vakalar",
    title: "Kliniğimizden Vakalar",
    titleEn: "Cases from Our Clinic",
    tint: "border-rose-200 to-rose-100/80 hover:border-rose-300",
  },
  {
    href: "/asistan/kongre-kareleri",
    art: "kongre",
    title: "Kongrelerden Kareler",
    titleEn: "Snapshots from Congresses",
    tint: "border-amber-200 to-amber-100/80 hover:border-amber-300",
  },
];

export default async function AssistantsPage() {
  const [signedIn, leaders, lang] = await Promise.all([currentUserEmail().then(Boolean), topStreaks(3), getLang()]);
  return (
    <>
      <div className="mb-8 grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <PageTitle flush tone="violet" title={tx(lang, "Asistan Odası", "Residents' Room")} desc={tx(lang, "Kardiyoloji asistanlarımız için çalışma ve vaka tartışma alanı.", "A study and case discussion space for our cardiology residents.")} />
        </div>
        {/* Spot kartlar: tek dosyalık beyaz tahta (tools/spot-kartlar), herkese açık */}
        <iframe
          title={tx(lang, "Kardiyoloji spot kartları", "Cardiology spot cards")}
          src={`/araclar/spot-kartlar/${lang === "en" ? "en" : "index"}.html`}
          width={264}
          height={204}
          className="mx-auto block max-w-full border-0 lg:mr-0"
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map((s) => (
          <Link key={s.href} href={s.href} className={`group overflow-hidden rounded-2xl border bg-gradient-to-br from-white transition hover:-translate-y-0.5 hover:shadow-md ${s.tint}`}>
            <div className="overflow-hidden">
              <div className="transition duration-300 group-hover:scale-105">
                <StudyArt slug={s.art} />
              </div>
            </div>
            <div className="p-6 pt-4">
              <h2 className="text-xl font-semibold text-slate-900">{lang === "en" ? s.titleEn : s.title}</h2>
              <span className="mt-3 inline-block text-sm font-medium text-brand">
                {s.locked && !signedIn ? tx(lang, "🔒 Giriş yaparak aç →", "🔒 Sign in to open →") : tx(lang, "Aç →", "Open →")}
              </span>
            </div>
          </Link>
        ))}
      </div>
      <section className="mt-8 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-semibold text-slate-900">🏆 {tx(lang, "Seri liderleri", "Streak leaders")}</h2>
          <Link href="/asistan/soru-bankasi?seri=1" className="text-sm font-medium text-brand">
            {tx(lang, "Seriye başla →", "Start a streak →")}
          </Link>
        </div>
        <StreakLeaders top={leaders} />
      </section>
    </>
  );
}
