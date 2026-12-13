import type { Metadata } from "next";
import Link from "@/components/LocalLink";
import { PageTitle } from "@/components/PageTitle";
import { educationTools } from "@/lib/content";
import { getLang } from "@/lib/lang";
import { pick, tx } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "Kateter Odası", "Cath Lab") };
}

export default async function EducationPage() {
  const lang = await getLang();
  return (
    <>
      <PageTitle tone="emerald"
        title={tx(lang, "Kateter Odası", "Cath Lab")}
        desc={tx(lang, "Kateterizasyon simülasyonları ve hemodinami hesaplayıcısı. Bilgisayarda en iyi deneyim için geniş ekran önerilir.", "Catheterisation simulations and a haemodynamics calculator. A wide screen is recommended for the best experience.")}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        {educationTools.map((t) => (
          <Link
            key={t.slug}
            href={`/kateter-odasi/${t.slug}`}
            className="group rounded-2xl border border-emerald-200 bg-gradient-to-br from-white to-emerald-100/80 p-6 shadow-sm transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-md"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-brand">{pick(lang, t.kind, t.kindEn)}</p>
            <h2 className="mt-1 text-lg font-semibold">{pick(lang, t.title, t.titleEn)}</h2>
            <p className="mt-2 text-sm text-slate-600">{pick(lang, t.desc, t.descEn)}</p>
            <span className="mt-4 inline-block text-sm font-semibold text-brand group-hover:underline">{tx(lang, "Aç →", "Open →")}</span>
          </Link>
        ))}
        <div className="rounded-2xl border border-dashed border-emerald-300 bg-emerald-50/60 p-6">
          <p className="text-xs font-medium uppercase tracking-wide text-emerald-700">{tx(lang, "Yakında", "Coming soon")}</p>
          <h2 className="mt-1 text-lg font-semibold">{tx(lang, "Koroner Anjiyografi Eğitimi ve Simülasyonu", "Coronary Angiography Training and Simulation")}</h2>
          <p className="mt-2 text-sm text-slate-600">{tx(lang, "İlerleyen zamanlarda eklenecektir.", "Will be added in the future.")}</p>
        </div>
      </div>
    </>
  );
}
