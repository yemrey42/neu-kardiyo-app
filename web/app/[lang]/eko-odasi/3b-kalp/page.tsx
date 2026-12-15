import type { Metadata } from "next";
import Link from "@/components/LocalLink";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";

const SRC = "/araclar/eko-3b/index.html";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "3B Kalp: Kapak ve Şant Hesaplamaları", "3D Heart: Valve and Shunt Calculations") };
}

// Tek parça 3B araç (dört kapak + şant; aort, mitral, şant hesaplamaları); kendi içinde tam ekran düzende çalıştığı için
// içeriğe göre büyüyen SimFrame yerine ekran yüksekliğinde sabit bir çerçevede gösterilir.
export default async function Heart3DPage() {
  const lang = await getLang();
  const title = tx(lang, "3B Kalp: Kapak ve Şant Hesaplamaları", "3D Heart: Valve and Shunt Calculations");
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
      {lang === "en" && <p className="text-sm text-slate-500">The tool itself is currently in Turkish.</p>}
      <iframe
        src={SRC}
        title={title}
        allow="fullscreen"
        allowFullScreen
        className="h-[calc(100dvh-9rem)] min-h-[560px] w-full rounded-2xl border border-slate-200 bg-[#09111f]"
      />
    </div>
  );
}
