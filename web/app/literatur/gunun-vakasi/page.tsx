import Link from "next/link";
import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { CaseCard, allCases } from "@/components/DailyCase";

export const metadata: Metadata = { title: "Günün Vakası Arşivi" };

// Her gün eklenen "Günün vakası" kayıtlarının tamamı; hiçbir gün silinmez.
export default function DailyCaseArchive() {
  const cases = allCases();
  return (
    <>
      <Link href="/literatur" className="text-sm text-brand">← Literatür</Link>
      <PageTitle tone="violet" title="Günün Vakası Arşivi" desc="Literatürden, ek videoları olan kardiyak görüntüleme vakaları." />
      <ul className="grid gap-4 md:grid-cols-2">
        {cases.map((c) => (
          <li key={c.date + c.url} className="rounded-2xl border border-violet-200 bg-gradient-to-br from-white to-violet-50 p-5">
            <CaseCard c={c} large />
          </li>
        ))}
      </ul>
    </>
  );
}
