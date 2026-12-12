import Link from "@/components/LocalLink";
import { notFound } from "next/navigation";
import { studies, statusEn } from "@/lib/content";
import { getLang } from "@/lib/lang";
import { pick, tx } from "@/lib/i18n";
import { currentUserEmail } from "@/lib/supabaseServer";
import { TeamGate } from "@/components/TeamGate";

export const dynamic = "force-dynamic";

export default async function StudyDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // Girişsiz ziyaretçi, adresin geçerli bir çalışma olup olmadığını da öğrenmez.
  if (!(await currentUserEmail())) return <TeamGate next={`/calismalar/${slug}`} />;
  const study = studies.find((s) => s.slug === slug);
  if (!study) notFound();
  const lang = await getLang();

  return (
    <div className="max-w-3xl space-y-6">
      <Link href="/calismalar" className="text-sm text-brand">{tx(lang, "← Tüm çalışmalar", "← All studies")}</Link>
      <h1 className="text-3xl font-bold">{pick(lang, study.title, study.titleEn)}</h1>
      <p className="text-slate-600">{pick(lang, study.summary, study.summaryEn)}</p>

      <dl className="grid grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-white p-5 text-sm">
        <dt className="text-slate-500">{tx(lang, "Alan", "Field")}</dt><dd>{pick(lang, study.area, study.areaEn)}</dd>
        <dt className="text-slate-500">{tx(lang, "Durum", "Status")}</dt><dd>{lang === "en" ? statusEn[study.status] : study.status}</dd>
        {study.ethicsApprovalNo && (<><dt className="text-slate-500">{tx(lang, "Etik kurul onay no", "Ethics approval no.")}</dt><dd>{study.ethicsApprovalNo}</dd></>)}
      </dl>

      {study.status !== "pasif" && (
      <Link
        href={`/calismalar/${study.slug}/veri-girisi`}
        className="inline-block rounded bg-brand px-4 py-2 text-white hover:bg-brand-dark"
      >
        {tx(lang, "Veri girişi (yetkili ekip)", "Data entry (authorised team)")}
      </Link>
      )}
    </div>
  );
}
