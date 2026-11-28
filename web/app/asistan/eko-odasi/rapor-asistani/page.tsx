import Link from "next/link";
import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { currentUserEmail } from "@/lib/supabaseServer";
import { AssistantGate } from "@/components/TeamGate";
import { reportAiConfigured } from "@/lib/reportAssistant";
import { ReportAssistant } from "./ReportAssistant";

export const metadata: Metadata = { title: "TTE/TEE Rapor Asistanı" };

export default async function ReportAssistantPage() {
  if (!(await currentUserEmail())) return <AssistantGate next="/asistan/eko-odasi/rapor-asistani" title="TTE/TEE Rapor Asistanı" />;
  return (
    <>
      <Link href="/asistan/eko-odasi" className="text-sm text-brand">
        ← Ekokardiyografi Odası
      </Link>
      <PageTitle tone="emerald" title="TTE/TEE Rapor Asistanı" desc="Rapor metnini yapıştır; standart rapor, sonuç ve öneriler hazırlansın." />
      <ReportAssistant ready={reportAiConfigured()} />
    </>
  );
}
