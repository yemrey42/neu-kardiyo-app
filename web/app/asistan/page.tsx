import Link from "next/link";
import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { currentUserEmail } from "@/lib/supabaseServer";
import { topStreaks } from "@/lib/streakBoard";
import { StreakLeaders } from "@/components/StreakLeaders";
import { StudyArt } from "@/components/StudyArt";

export const metadata: Metadata = { title: "Asistan Odası" };

const sections = [
  {
    href: "/asistan/soru-bankasi",
    art: "soru-bankasi",
    title: "Teorik Soru Bankası",
    tint: "border-violet-200 to-violet-100/80 hover:border-violet-300",
  },
  {
    href: "/asistan/doppler",
    art: "doppler",
    locked: true,
    title: "Doppler Hemodinami",
    tint: "border-sky-200 to-sky-100/80 hover:border-sky-300",
  },
  {
    href: "/asistan/vakalar",
    art: "vakalar",
    title: "Kliniğimizden Vakalar",
    tint: "border-rose-200 to-rose-100/80 hover:border-rose-300",
  },
  {
    href: "/asistan/kongre-kareleri",
    art: "kongre",
    title: "Kongrelerden Kareler",
    tint: "border-amber-200 to-amber-100/80 hover:border-amber-300",
  },
];

export default async function AssistantsPage() {
  const [signedIn, leaders] = await Promise.all([currentUserEmail().then(Boolean), topStreaks(3)]);
  return (
    <>
      <div className="mb-8 grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <PageTitle flush tone="violet" title="Asistan Odası" desc="Kardiyoloji asistanlarımız için çalışma ve vaka tartışma alanı." />
        </div>
        <section className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-semibold text-slate-900">🏆 Seri liderleri</h2>
            <Link href="/asistan/soru-bankasi?seri=1" className="text-sm font-medium text-brand">
              Seriye başla →
            </Link>
          </div>
          <StreakLeaders top={leaders} />
        </section>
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
              <h2 className="text-xl font-semibold text-slate-900">{s.title}</h2>
              <span className="mt-3 inline-block text-sm font-medium text-brand">
                {s.locked && !signedIn ? "🔒 Giriş yaparak aç →" : "Aç →"}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
