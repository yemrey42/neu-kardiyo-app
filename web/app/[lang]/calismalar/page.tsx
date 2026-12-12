import Link from "@/components/LocalLink";
import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { studies, academicTracking } from "@/lib/content";
import { currentUserEmail } from "@/lib/supabaseServer";
import { TeamGate } from "@/components/TeamGate";
import { StudyCards } from "@/components/StudyCards";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "Klinik Çalışmalar", "Clinical Studies") };
}
export const dynamic = "force-dynamic";

export default async function StudiesPage() {
  if (!(await currentUserEmail())) return <TeamGate next="/calismalar" />;
  const lang = await getLang();
  const en = lang === "en";
  return (
    <>
      <PageTitle tone="sky"
        title={tx(lang, "Klinik Çalışmalar", "Clinical Studies")}
        desc={tx(lang, "Kliniğimizde yürütülen çalışmalar. Veri girişi yalnızca yetkili araştırma ekibine açıktır ve yalnızca anonimleştirilmiş veri kabul eder.", "Studies conducted in our clinic. Data entry is open only to the authorised research team and accepts anonymised data only.")}
      />
      <StudyCards studies={studies} lang={lang} />

      <h2 className="mt-12 mb-4 text-xl font-semibold">{tx(lang, "Akademik Takip (ekip içi)", "Academic Tracking (team only)")}</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {academicTracking.map((a) => (
          <div key={a.title} className="rounded-xl border border-dashed border-slate-300 bg-white p-5">
            <h3 className="font-semibold">{en ? a.titleEn : a.title}</h3>
            <p className="mt-1 text-sm text-slate-600">{en ? a.descEn : a.desc}</p>
            <p className="mt-2 text-xs text-slate-500">{tx(lang, "Giriş yapan ekip üyelerine açılacak.", "Will open to signed-in team members.")}</p>
          </div>
        ))}
      </div>
    </>
  );
}
