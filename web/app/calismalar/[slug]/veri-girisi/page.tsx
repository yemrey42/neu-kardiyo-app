import Link from "next/link";
import { notFound } from "next/navigation";
import { studies } from "@/lib/content";
import { getFormSpec, groupBySection } from "@/lib/studyForms";
import { studySheetConfig } from "@/lib/studyConfig";
import { currentUserEmail } from "@/lib/supabaseServer";
import { TeamGate } from "@/components/TeamGate";
import { logout } from "@/app/giris/actions";
import { StudyForm } from "./StudyForm";

export const dynamic = "force-dynamic";

// Veriler Streamlit ile aynı Google Sheets sekmelerine, eski kayıtların altına yazılır (bkz. lib/studyConfig.ts).
// Kurallar:
//  - Hasta çalışmanın kendi dosya numarasıyla tanımlanır (hastane dosya no değil).
//  - Ad, soyad, TC kimlik no, telefon girilmez.
//  - Etik kurul onay numarası opsiyoneldir; girilirse her satıra yazılır.
export default async function DataEntry({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const here = `/calismalar/${slug}/veri-girisi`;
  const email = await currentUserEmail();
  if (!email) return <TeamGate next={here} />;
  const study = studies.find((s) => s.slug === slug);
  const spec = getFormSpec(slug);
  const cfg = studySheetConfig[slug];
  if (!study || !spec || !cfg) notFound();

  return (
    <div className="space-y-6">
      <Link href={`/calismalar/${study.slug}`} className="text-sm text-brand">← {study.title}</Link>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Veri Girişi: {study.title}</h1>
        {email && (
          <form action={logout} className="text-sm text-slate-500">
            <input type="hidden" name="next" value={here} />
            {email} · <button className="underline">Çıkış</button>
          </form>
        )}
      </div>

      {study.ethicsApprovalNo && <p className="text-sm text-slate-500">Etik kurul onay no: {study.ethicsApprovalNo}</p>}

      <StudyForm slug={slug} spec={spec} sections={groupBySection(spec)} />
    </div>
  );
}
