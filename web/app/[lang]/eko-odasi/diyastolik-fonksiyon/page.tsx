import type { Metadata } from "next";
import Link from "@/components/LocalLink";
import { PageTitle } from "@/components/PageTitle";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { DiastolicTool } from "./DiastolicTool";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "Diyastolik Fonksiyon", "Diastolic Function") };
}

export default async function DiastolicPage() {
  const lang = await getLang();
  return (
    <>
      <Link href="/eko-odasi" className="text-sm text-brand">← {tx(lang, "Eko Odası", "Echo Room")}</Link>
      <div className="mt-4">
        <PageTitle tone="emerald"
          title={tx(lang, "Diyastolik Fonksiyon", "Diastolic Function")}
          desc={tx(
            lang,
            "Ekodaki ölçümlerinizi girin; dolum basıncı ve evre anında, Doppler çizimleri ve kalp şeması üzerinde görünsün. Eksik parametrede de karar vermenize yardım eder.",
            "Enter your echo measurements and see filling pressure and grade at once, on the Doppler drawings and the heart diagram. It also helps you decide when a parameter is missing.",
          )}
        />
      </div>
      <DiastolicTool />
    </>
  );
}
