import Link from "next/link";
import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { currentUserEmail } from "@/lib/supabaseServer";
import { topStreaks } from "@/lib/streakBoard";
import { StreakLeaders } from "@/components/StreakLeaders";

export const metadata: Metadata = { title: "Asistan Odası" };

const sections = [
  {
    href: "/asistan/soru-bankasi",
    title: "Teorik Soru Bankası",
    accent: "bg-violet-50 text-violet-700",
    tint: "border-violet-200 to-violet-100/80 hover:border-violet-300",
    icon: <path d="M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />,
  },
  {
    href: "/asistan/doppler",
    locked: true,
    title: "Doppler Hemodinami",
    accent: "bg-sky-50 text-sky-700",
    tint: "border-sky-200 to-sky-100/80 hover:border-sky-300",
    icon: <path d="M2 16h3l2-8 3 12 3-14 3 10 2-4h4" />,
  },
  {
    href: "/asistan/vakalar",
    title: "Kliniğimizden Vakalar",
    accent: "bg-red-50 text-brand",
    tint: "border-rose-200 to-rose-100/80 hover:border-rose-300",
    icon: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <circle cx="9" cy="11" r="2" />
        <path d="M21 16l-5-5-9 8" />
      </>
    ),
  },
  {
    href: "/asistan/kongre-kareleri",
    title: "Kongrelerden Kareler",
    accent: "bg-amber-50 text-amber-700",
    tint: "border-amber-200 to-amber-100/80 hover:border-amber-300",
    icon: (
      <>
        <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z" />
        <path d="M17 6h3v2a3 3 0 0 1-3 3M7 6H4v2a3 3 0 0 0 3 3" />
      </>
    ),
  },
];

export default async function AssistantsPage() {
  const [signedIn, leaders] = await Promise.all([currentUserEmail().then(Boolean), topStreaks(3)]);
  return (
    <>
      <PageTitle tone="violet" title="Asistan Odası" desc="Kardiyoloji asistanlarımız için çalışma ve vaka tartışma alanı." />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map((s) => (
          <Link key={s.href} href={s.href} className={`group rounded-2xl border bg-gradient-to-br from-white p-6 transition hover:-translate-y-0.5 hover:shadow-md ${s.tint}`}>
            <span className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${s.accent}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden>
                {s.icon}
              </svg>
            </span>
            <h2 className="mt-4 text-xl font-semibold text-slate-900">{s.title}</h2>
            <span className="mt-4 inline-block text-sm font-medium text-brand">
              {s.locked && !signedIn ? "🔒 Giriş yaparak aç →" : "Aç →"}
            </span>
          </Link>
        ))}
      </div>
      <section className="mt-8 max-w-md rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-semibold text-slate-900">🏆 Seri liderleri</h2>
          <Link href="/asistan/soru-bankasi?seri=1" className="text-sm font-medium text-brand">
            Seriye başla →
          </Link>
        </div>
        <StreakLeaders top={leaders} />
      </section>
    </>
  );
}
