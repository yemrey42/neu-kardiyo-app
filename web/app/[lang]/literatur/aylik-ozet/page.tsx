import Link from "@/components/LocalLink";
import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { IssueItems, allIssues } from "@/components/MonthlyDigest";
import { YearSection, yearReview } from "@/components/yil-ozeti/YearReview";
import { getLang } from "@/lib/lang";
import { pick, tx } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "Aylık Özet Arşivi", "Monthly Digest Archive") };
}

// Her ay eklenen "Önemli gelişmeler" özetlerinin tamamı; hiçbir ay silinmez.
export default async function DigestArchivePage() {
  const lang = await getLang();
  const issues = allIssues();
  return (
    <>
      <Link href="/literatur" className="text-sm text-brand">
        {tx(lang, "← Literatür", "← Literature")}
      </Link>
      <PageTitle tone="teal" title={tx(lang, "Aylık Özet Arşivi", "Monthly Digest Archive")} desc={tx(lang, "Kılavuzlar, konsensüs bildirileri, kongre çalışmaları ve önemli gelişmelerin aylık özetleri.", "Monthly summaries of guidelines, consensus statements, congress trials and other key developments.")} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[200px_minmax(0,1fr)] lg:items-start">
        <nav className="flex flex-wrap gap-2 lg:sticky lg:top-20 lg:flex-col">
          <a href={`#${yearReview.id}`} className="rounded-full bg-rose-50 px-3 py-1 text-sm font-semibold text-brand ring-1 ring-rose-200 hover:bg-rose-100 lg:rounded-lg">
            {pick(lang, yearReview.title, yearReview.titleEn)}
          </a>
          {issues.map((iss) => (
            <a key={iss.month} href={`#${iss.month}`} className="rounded-full bg-white px-3 py-1 text-sm font-medium text-teal-800 ring-1 ring-teal-200 hover:bg-teal-50 lg:rounded-lg">
              {pick(lang, iss.title, iss.titleEn)}
            </a>
          ))}
        </nav>
        <div className="space-y-10">
          <YearSection lang={lang} />
          {issues.map((iss) => (
            <section key={iss.month} id={iss.month} className="scroll-mt-24 rounded-2xl border border-teal-300 bg-gradient-to-b from-teal-100 to-cyan-50 p-6">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">{pick(lang, iss.title, iss.titleEn)}</h2>
              {iss.intro && <p className="mt-1 text-sm text-slate-600">{pick(lang, iss.intro, iss.introEn)}</p>}
              <div className="mt-5">
                <IssueItems month={iss.month} monthTitle={pick(lang, iss.title, iss.titleEn)} items={iss.items} lang={lang} />
              </div>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
