import Link from "@/components/LocalLink";
import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { clinicPublications, type Article } from "@/lib/pubmed";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";
import { retrySoon } from "@/lib/retrySoon";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "Kliniğimizin Yer Aldığı Yayınlar", "Publications from Our Clinic") };
}
export const revalidate = 86400;

export default async function ClinicPublicationsPage() {
  const lang = await getLang();
  let items: Article[] = [];
  let error = false;
  try {
    items = await clinicPublications();
  } catch (e) {
    console.error(e);
    error = true;
    await retrySoon();
  }
  return (
    <>
      <Link href="/literatur" className="text-sm text-brand">{tx(lang, "← Literatür", "← Literature")}</Link>
      <PageTitle tone="teal" title={tx(lang, "Kliniğimizin Yer Aldığı Yayınlar", "Publications from Our Clinic")} desc={tx(lang, "NEÜ Kardiyoloji'nin yer aldığı PubMed yayınları.", "PubMed publications involving NEU Cardiology.")} />
      {error ? (
        <p className="text-sm text-slate-500">{tx(lang, "PubMed'e şu an ulaşılamıyor.", "PubMed cannot be reached right now.")}</p>
      ) : (
        <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {items.map((a) => (
            <li key={a.pmid} className="p-4">
              <a href={a.url} target="_blank" rel="noopener noreferrer" className="font-medium hover:text-brand">
                {a.title}
              </a>
              <p className="mt-1 text-sm text-slate-500">
                <span className="font-medium text-slate-700">{a.journal}</span> · {a.date}
                {a.authors && <> · {a.authors}</>}
              </p>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-6 text-xs text-slate-500">{tx(lang, "Kaynak: PubMed (NCBI).", "Source: PubMed (NCBI).")}</p>
    </>
  );
}
