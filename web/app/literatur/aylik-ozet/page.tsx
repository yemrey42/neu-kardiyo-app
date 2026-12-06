import Link from "next/link";
import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { IssueItems, allIssues } from "@/components/MonthlyDigest";

export const metadata: Metadata = { title: "Aylık Özet Arşivi" };

// Her ay eklenen "Önemli gelişmeler" özetlerinin tamamı; hiçbir ay silinmez.
export default function DigestArchivePage() {
  const issues = allIssues();
  return (
    <>
      <Link href="/literatur" className="text-sm text-brand">
        ← Literatür
      </Link>
      <PageTitle tone="teal" title="Aylık Özet Arşivi" desc="Kılavuzlar, konsensüs bildirileri, kongre çalışmaları ve önemli gelişmelerin aylık özetleri." />
      <div className="grid gap-8 lg:grid-cols-[200px_minmax(0,1fr)] lg:items-start">
        <nav className="flex flex-wrap gap-2 lg:sticky lg:top-20 lg:flex-col">
          {issues.map((iss) => (
            <a key={iss.month} href={`#${iss.month}`} className="rounded-full bg-white px-3 py-1 text-sm font-medium text-teal-800 ring-1 ring-teal-200 hover:bg-teal-50 lg:rounded-lg">
              {iss.title}
            </a>
          ))}
        </nav>
        <div className="space-y-10">
          {issues.map((iss) => (
            <section key={iss.month} id={iss.month} className="scroll-mt-24 rounded-2xl border border-teal-300 bg-gradient-to-b from-teal-100 to-cyan-50 p-6">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">{iss.title}</h2>
              {iss.intro && <p className="mt-1 text-sm text-slate-600">{iss.intro}</p>}
              <div className="mt-5">
                <IssueItems month={iss.month} monthTitle={iss.title} items={iss.items} />
              </div>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
