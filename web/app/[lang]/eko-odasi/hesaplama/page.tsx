import type { Metadata } from "next";
import Link from "@/components/LocalLink";
import { PageTitle } from "@/components/PageTitle";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";
import { Calculators } from "./Calculators";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "Eko Hesaplayıcıları", "Echo Calculators") };
}

export default async function CalculatorsPage() {
  const lang = await getLang();
  return (
    <>
      <Link href="/eko-odasi" className="text-sm text-brand">
        {tx(lang, "← Ekokardiyografi Odası", "← Echocardiography Room")}
      </Link>
      <div className="mt-4">
        <PageTitle
          tone="emerald"
          title={tx(lang, "Eko Hesaplayıcıları", "Echo Calculators")}
          desc={tx(lang, "Ölçümden sonuca: ASE/EACVI ve ESC eşikleriyle yorum, formül ve kaynak.", "From measurement to result: interpretation against ASE/EACVI and ESC cut-offs, with formula and reference.")}
        />
      </div>
      <Calculators />
    </>
  );
}
