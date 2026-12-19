import type { Metadata } from "next";
import Link from "@/components/LocalLink";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";
import { ToolFrame } from "@/components/ToolFrame";

const SRC_TR = "/araclar/eko-3b/index.html";
const SRC_EN = "/araclar/eko-3b/index.en.html";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "3B Kalp: Eko Hesaplamaları", "3D Heart: Valve and Shunt Calculations") };
}

// Tek parça 3B araç. Türkçe: genel EKO + kapak ve şant hesaplamaları (2026-12-19 sürümü, tek dosya).
// İngilizce: önceki kapak ve şant sürümünün kopyası (index.en.html + apps/ + models/), yeni sürümün İngilizcesi gelene kadar.
export default async function Heart3DPage({ searchParams }: { searchParams: Promise<{ tur?: string }> }) {
  const lang = await getLang();
  const SRC = lang === "en" ? SRC_EN : SRC_TR;
  // Eko Odası'ndaki "Anatomi turu" düğmesi: Türkçe araçta tur videosu açılışta başlar.
  const src = lang !== "en" && (await searchParams).tur !== undefined ? `${SRC}?tur=1` : SRC;
  const title = tx(lang, "3B Kalp: Eko Hesaplamaları", "3D Heart: Valve and Shunt Calculations");
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/eko-odasi" className="text-sm text-brand">
          {tx(lang, "← Ekokardiyografi Odası", "← Echocardiography Room")}
        </Link>
        <a href={SRC} target="_blank" rel="noopener" className="text-sm text-slate-500 hover:text-brand">
          {tx(lang, "Tam ekran aç ↗", "Open full screen ↗")}
        </a>
      </div>
      <ToolFrame src={src} title={title} bg="#09111f" />
    </div>
  );
}
