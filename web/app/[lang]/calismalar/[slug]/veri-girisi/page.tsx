import Link from "@/components/LocalLink";
import { notFound } from "next/navigation";
import { studies } from "@/lib/content";
import { getFormSpec, groupBySection } from "@/lib/studyForms";
import { studySheetConfig } from "@/lib/studyConfig";
import { currentUserEmail } from "@/lib/supabaseServer";
import { TeamGate } from "@/components/TeamGate";
import { logout } from "@/app/[lang]/giris/actions";
import { StudyForm } from "./StudyForm";
import { RecordList, type RecordRow } from "./RecordList";
import { readRows } from "@/lib/sheets";

export const dynamic = "force-dynamic";

// Veriler Streamlit ile aynı Google Sheets sekmelerine, eski kayıtların altına yazılır (bkz. lib/studyConfig.ts).
// Kurallar:
//  - Hasta çalışmanın kendi dosya numarasıyla tanımlanır (hastane dosya no değil).
//  - Ad, soyad, TC kimlik no, telefon girilmez.
//  - Etik kurul onay numarası opsiyoneldir; girilirse her satıra yazılır.
export default async function DataEntry({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ duzenle?: string; guncellendi?: string }>;
}) {
  const { slug } = await params;
  const { duzenle, guncellendi } = await searchParams;
  const here = `/calismalar/${slug}/veri-girisi`;
  const email = await currentUserEmail();
  if (!email) return <TeamGate next={here} />;
  const study = studies.find((s) => s.slug === slug);
  const spec = getFormSpec(slug);
  const cfg = studySheetConfig[slug];
  if (!study || !spec || !cfg) notFound();

  let sheetRows: Record<string, string>[] = [];
  let readError = false;
  try {
    sheetRows = await readRows(cfg.tab);
  } catch (e) {
    console.error(e);
    readError = true;
  }
  const rows: RecordRow[] = sheetRows
    .filter((r) => (r[cfg.uniqueCol] ?? "").trim())
    .map((r) => ({
      uid: r[cfg.uniqueCol].trim(),
      code: r[cfg.idCol] ?? "",
      visit: r["Ziyaret"] ?? "",
      date: r["Tarih"] ?? "",
      extra: cfg.listCols.map(([k]) => r[k] ?? ""),
    }))
    .reverse();
  const editRow = duzenle ? sheetRows.find((r) => (r[cfg.uniqueCol] ?? "").trim() === duzenle) : undefined;
  const initial = editRow
    ? { uid: duzenle!, code: editRow[cfg.idCol] ?? "", visit: editRow["Ziyaret"] ?? "", date: editRow["Tarih"] ?? "", values: Object.fromEntries(spec.fields.map((f) => [f.key, editRow[f.key] ?? ""])) }
    : undefined;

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

      {readError ? (
        <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">Kayıtlar Google Sheets'ten okunamadı.</p>
      ) : (
        <RecordList slug={slug} rows={rows} showVisit={spec.visits.length > 0} editHref={here} cols={cfg.listCols.map(([, l]) => l)} />
      )}
      {guncellendi && <p className="text-sm text-green-700">Güncellendi: {guncellendi}</p>}
      {duzenle && !editRow && !readError && <p className="text-sm text-red-700">Düzenlenecek kayıt bulunamadı: {duzenle}</p>}

      <div id="form">
        <StudyForm
          key={initial?.uid ?? "yeni"}
          slug={slug}
          spec={spec}
          sections={groupBySection(spec)}
          initial={initial}
          lockDate={!!cfg.idWithDate}
          cancelHref={here}
        />
      </div>
    </div>
  );
}
