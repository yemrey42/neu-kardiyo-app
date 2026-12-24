import type { Metadata } from "next";
import Link from "@/components/LocalLink";
import { ToolFrame } from "@/components/ToolFrame";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";

const FILE = { tr: "/simulasyon/ekg/index.html", en: "/simulasyon/ekg/index-en.html" };

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "EKG Odası: simülasyon ve yaklaşım", "ECG Room: simulation and approach") };
}

// Simülasyon ve Yaklaşım sekmeleri herkese açık, "Örnek EKG'ler" sekmesi stajyer şifresi ister. Kaynak: public/simulasyon/ekg/.
export default async function EkgSimPage() {
  const lang = await getLang();
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/ekg" className="text-sm text-brand">{tx(lang, "← EKG Odası", "← ECG Room")}</Link>
        <a href={FILE[lang]} target="_blank" rel="noopener" className="text-sm text-slate-500 hover:text-brand">
          {tx(lang, "Tam ekran aç ↗", "Open full screen ↗")}
        </a>
      </div>
      <ToolFrame src={FILE[lang]} title={tx(lang, "Acil EKG Simülasyonu", "Emergency ECG Simulation")} bg="#090f1c" />
    </div>
  );
}
