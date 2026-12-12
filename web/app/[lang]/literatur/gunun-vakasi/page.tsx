import Link from "@/components/LocalLink";
import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { allCases } from "@/components/DailyCase";
import { CaseArchiveList } from "@/components/CaseArchiveList";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "Günün Vakası Arşivi", "Case of the Day Archive") };
}

// Her gün eklenen "Günün vakası" kayıtlarının tamamı; hiçbir gün silinmez.
export default async function DailyCaseArchive() {
  const lang = await getLang();
  const cases = allCases();
  return (
    <>
      <Link href="/literatur" className="text-sm text-brand">{tx(lang, "← Literatür", "← Literature")}</Link>
      <PageTitle tone="violet" title={tx(lang, "Günün Vakası Arşivi", "Case of the Day Archive")} desc={tx(lang, "Literatürden güncel kardiyak görüntüleme vakaları.", "Recent cardiac imaging cases from the literature.")} />
      <CaseArchiveList cases={cases} />
    </>
  );
}
