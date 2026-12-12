import Link from "next/link";
import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { clinicPublications, type Article } from "@/lib/pubmed";

export const metadata: Metadata = { title: "Kliniğimizin Yer Aldığı Yayınlar" };
export const revalidate = 86400;

export default async function ClinicPublicationsPage() {
  let items: Article[] = [];
  let error = false;
  try {
    items = await clinicPublications();
  } catch (e) {
    console.error(e);
    error = true;
  }
  return (
    <>
      <Link href="/literatur" className="text-sm text-brand">← Literatür</Link>
      <PageTitle tone="teal" title="Kliniğimizin Yer Aldığı Yayınlar" desc="NEÜ Kardiyoloji'nin yer aldığı PubMed yayınları." />
      {error ? (
        <p className="text-sm text-slate-500">PubMed'e şu an ulaşılamıyor.</p>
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
      <p className="mt-6 text-xs text-slate-500">Kaynak: PubMed (NCBI).</p>
    </>
  );
}
