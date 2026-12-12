import Link from "next/link";
import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { studies, academicTracking } from "@/lib/content";
import { currentUserEmail } from "@/lib/supabaseServer";
import { TeamGate } from "@/components/TeamGate";
import { StudyCards } from "@/components/StudyCards";

export const metadata: Metadata = { title: "Klinik Çalışmalar" };
export const dynamic = "force-dynamic";

export default async function StudiesPage() {
  if (!(await currentUserEmail())) return <TeamGate next="/calismalar" />;
  return (
    <>
      <PageTitle tone="sky"
        title="Klinik Çalışmalar"
        desc="Kliniğimizde yürütülen çalışmalar. Veri girişi yalnızca yetkili araştırma ekibine açıktır ve yalnızca anonimleştirilmiş veri kabul eder."
      />
      <StudyCards studies={studies} />

      <h2 className="mt-12 mb-4 text-xl font-semibold">Akademik Takip (ekip içi)</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {academicTracking.map((a) => (
          <div key={a.title} className="rounded-xl border border-dashed border-slate-300 bg-white p-5">
            <h3 className="font-semibold">{a.title}</h3>
            <p className="mt-1 text-sm text-slate-600">{a.desc}</p>
            <p className="mt-2 text-xs text-slate-500">Giriş yapan ekip üyelerine açılacak.</p>
          </div>
        ))}
      </div>
    </>
  );
}
