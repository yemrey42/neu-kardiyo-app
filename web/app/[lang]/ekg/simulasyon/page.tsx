import type { Metadata } from "next";
import Link from "@/components/LocalLink";
import { ToolFrame } from "@/components/ToolFrame";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";

const FILE = "/simulasyon/ekg/index.html";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "Acil EKG Simülasyonu", "Emergency ECG Simulation") };
}

// Herkese açık. Vakalar ve EKG üreteci: public/simulasyon/ekg/ (vakalar.js, ekg.js, hasta/).
export default async function EkgSimPage() {
  const lang = await getLang();
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/ekg" className="text-sm text-brand">{tx(lang, "← EKG Odası", "← ECG Room")}</Link>
        {lang === "en" && <span className="text-sm text-slate-500">The cases are in Turkish.</span>}
        <a href={FILE} target="_blank" rel="noopener" className="text-sm text-slate-500 hover:text-brand">
          {tx(lang, "Tam ekran aç ↗", "Open full screen ↗")}
        </a>
      </div>
      <ToolFrame src={FILE} title={tx(lang, "Acil EKG Simülasyonu", "Emergency ECG Simulation")} bg="#080f1d" />
    </div>
  );
}
