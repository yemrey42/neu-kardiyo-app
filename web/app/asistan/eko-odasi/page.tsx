import Link from "next/link";
import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { imagingModules } from "@/lib/content";
import { currentUserEmail } from "@/lib/supabaseServer";
import { AssistantGate } from "@/components/TeamGate";

export const metadata: Metadata = { title: "Ekokardiyografi Odası" };

export default async function ImagingPage() {
  if (!(await currentUserEmail())) return <AssistantGate next="/asistan/eko-odasi" title="Ekokardiyografi Odası" />;
  return (
    <>
      <Link href="/asistan" className="text-sm text-brand">
        ← Asistanlar İçin
      </Link>
      <PageTitle tone="emerald" title="Ekokardiyografi Odası" desc="Ekokardiyografi eğitim modülleri ve araçları." />
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/asistan/eko-odasi/rapor-asistani"
          className="group rounded-2xl border border-emerald-100 bg-gradient-to-br from-white to-emerald-50/70 p-6 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
        >
          <p className="text-xs font-medium uppercase tracking-wide text-emerald-700">Yapay zekâ aracı</p>
          <h2 className="mt-1 text-xl font-semibold text-slate-900">TTE/TEE Rapor Asistanı</h2>
          <p className="mt-1 text-slate-600">Klinik rapor metnini standart rapora çevirir; sonuç ve düzeltme önerileri ekler.</p>
          <span className="mt-4 inline-block text-sm font-medium text-brand">Aç →</span>
        </Link>
        {imagingModules.map((m) => (
          <Link
            key={m.slug}
            href={`/asistan/eko-odasi/${m.slug}`}
            className="group rounded-2xl border border-emerald-100 bg-gradient-to-br from-white to-emerald-50/70 p-6 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-emerald-700">{m.kind}</p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900">{m.title}</h2>
            <p className="mt-1 text-slate-600">{m.desc}</p>
            <span className="mt-4 inline-block text-sm font-medium text-brand">Aç →</span>
          </Link>
        ))}
      </div>
    </>
  );
}
