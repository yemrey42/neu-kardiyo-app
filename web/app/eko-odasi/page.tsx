import Link from "next/link";
import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { imagingModules } from "@/lib/content";
import { currentUserEmail } from "@/lib/supabaseServer";

export const metadata: Metadata = { title: "Ekokardiyografi Odası" };

export default async function ImagingPage() {
  // Sayfa herkese açık (başlıklar görünür); rapor asistanı ve modüller giriş ister.
  const signedIn = !!(await currentUserEmail());
  const open = signedIn ? "Aç →" : "🔒 Giriş yaparak aç →";
  return (
    <>
      <PageTitle tone="emerald" title="Ekokardiyografi Odası" desc="Ekokardiyografi eğitim modülleri ve araçları." />
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/eko-odasi/rapor-asistani"
          className="group rounded-2xl border border-emerald-200 bg-gradient-to-br from-white to-emerald-100/80 p-6 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
        >
          <p className="text-xs font-medium uppercase tracking-wide text-emerald-700">Yapay zekâ aracı</p>
          <h2 className="mt-1 text-xl font-semibold text-slate-900">TTE/TEE Rapor Asistanı</h2>
          <p className="mt-1 text-slate-600">Klinik rapor metnini standart rapora çevirir; sonuç ve düzeltme önerileri ekler.</p>
          <span className="mt-4 inline-block text-sm font-medium text-brand">{open}</span>
        </Link>
        {imagingModules.map((m) => (
          <Link
            key={m.slug}
            href={`/eko-odasi/${m.slug}`}
            className="group rounded-2xl border border-emerald-200 bg-gradient-to-br from-white to-emerald-100/80 p-6 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-emerald-700">{m.kind}</p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900">{m.title}</h2>
            <p className="mt-1 text-slate-600">{m.desc}</p>
            <span className="mt-4 inline-block text-sm font-medium text-brand">{open}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
