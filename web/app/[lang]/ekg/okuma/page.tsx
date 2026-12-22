import type { Metadata } from "next";
import Link from "@/components/LocalLink";
import { SinifKapisi } from "@/components/ekg/SinifKapisi";
import { ToolFrame } from "@/components/ToolFrame";
import { ekgErisimi } from "@/lib/ekgErisim";
import { bySection, loadQuestionBank } from "@/lib/questionBank";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";

const FILE = "/simulasyon/ekg/okuma.html";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "EKG Okuma", "ECG Reading"), robots: { index: false } };
}

// Stajyer şifresiyle açılır. Sorular /api/ekg-bankasi'ndan gelir (lib/ekgBankasi.json).
export default async function EcgReadingPage() {
  const lang = await getLang();
  if (!(await ekgErisimi())) {
    return <SinifKapisi next="/ekg/okuma" title={tx(lang, "EKG okuma: 500 EKG", "ECG reading: 500 ECGs")} text={tx(lang, "Tek satır şikâyet, 12 derivasyonlu EKG, dört şık. Staj grubunuza verilen şifreyle girin.", "One line of history, a 12-lead ECG, four options. Enter with the password given to your clerkship group. Content is in Turkish.")} />;
  }
  const { questions, origin } = await loadQuestionBank();
  const gercek = origin === "google" ? bySection(questions, "ekg").length : 0;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/ekg" className="text-sm text-brand">{tx(lang, "← EKG Odası", "← ECG Room")}</Link>
        {gercek > 0 && <Link href="/ekg/gercek" className="text-sm font-medium text-brand">{tx(lang, `Gerçek EKG'ler (${gercek})`, `Real ECGs (${gercek})`)}</Link>}
        <a href={FILE} target="_blank" rel="noopener" className="text-sm text-slate-500 hover:text-brand">{tx(lang, "Tam ekran aç ↗", "Open full screen ↗")}</a>
      </div>
      <ToolFrame src={FILE} title={tx(lang, "EKG okuma", "ECG reading")} bg="#080f1d" />
    </div>
  );
}
