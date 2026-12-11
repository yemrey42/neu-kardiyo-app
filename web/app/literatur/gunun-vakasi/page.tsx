import Link from "next/link";
import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { allCases } from "@/components/DailyCase";
import { CaseArchiveList } from "@/components/CaseArchiveList";

export const metadata: Metadata = { title: "Günün Vakası Arşivi" };

// Her gün eklenen "Günün vakası" kayıtlarının tamamı; hiçbir gün silinmez.
export default function DailyCaseArchive() {
  const cases = allCases();
  return (
    <>
      <Link href="/literatur" className="text-sm text-brand">← Literatür</Link>
      <PageTitle tone="violet" title="Günün Vakası Arşivi" desc="Literatürden güncel kardiyak görüntüleme vakaları." />
      <CaseArchiveList cases={cases} />
    </>
  );
}
