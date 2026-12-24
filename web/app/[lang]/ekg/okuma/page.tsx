import type { Metadata } from "next";
import Link from "@/components/LocalLink";
import { ToolFrame } from "@/components/ToolFrame";
import { ekgErisimi } from "@/lib/ekgErisim";
import { bySection, loadQuestionBank } from "@/lib/questionBank";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";

const FILE = { tr: "/simulasyon/ekg/index.html#ornek", en: "/simulasyon/ekg/index-en.html#ornek" };

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "Örnek EKG'ler", "Practice ECGs"), robots: { index: false } };
}

// EKG Odası'nın "Örnek EKG'ler" sekmesi. Şifreyi sekme kendi ekranında sorar; sorular /api/ekg-bankasi'ndan gelir.
export default async function EcgReadingPage() {
  const lang = await getLang();
  let gercek = 0;
  if (await ekgErisimi()) {
    const { questions, origin } = await loadQuestionBank();
    if (origin === "google") gercek = bySection(questions, "ekg").length;
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/ekg" className="text-sm text-brand">{tx(lang, "← EKG Odası", "← ECG Room")}</Link>
        {gercek > 0 && <Link href="/ekg/gercek" className="text-sm font-medium text-brand">{tx(lang, `Gerçek EKG'ler (${gercek})`, `Real ECGs (${gercek})`)}</Link>}
        <a href={FILE[lang]} target="_blank" rel="noopener" className="text-sm text-slate-500 hover:text-brand">{tx(lang, "Tam ekran aç ↗", "Open full screen ↗")}</a>
      </div>
      <ToolFrame src={FILE[lang]} title={tx(lang, "Örnek EKG'ler", "Practice ECGs")} bg="#090f1c" />
    </div>
  );
}
