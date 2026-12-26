import type { Metadata } from "next";
import Link from "@/components/LocalLink";
import { notFound } from "next/navigation";
import { imagingModules } from "@/lib/content";
import { SimFrame } from "@/app/[lang]/kateter-odasi/[slug]/SimFrame";
import { ToolFrame } from "@/components/ToolFrame";
import { currentUserEmail } from "@/lib/supabaseServer";
import { AssistantGate } from "@/components/TeamGate";
import { getLang } from "@/lib/lang";
import { pick, tx } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const lang = await getLang();
  const mod = imagingModules.find((m) => m.slug === slug);
  return { title: mod ? pick(lang, mod.title, mod.titleEn) : tx(lang, "Eko Odası", "Echo Room") };
}

export default async function ImagingModulePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const mod = imagingModules.find((m) => m.slug === slug);
  if (!mod?.file) notFound();
  const lang = await getLang();
  const title = pick(lang, mod.title, mod.titleEn);
  const file = pick(lang, mod.file, mod.fileEn);
  if (!(await currentUserEmail())) return <AssistantGate next={`/eko-odasi/${slug}`} title={title} />;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/eko-odasi" className="text-sm text-brand">
          {tx(lang, "← Eko Odası", "← Echo Room")}
        </Link>
        <a href={file} target="_blank" rel="noopener" className="text-sm text-slate-500 hover:text-brand">
          {tx(lang, "Tam ekran aç ↗", "Open full screen ↗")}
        </a>
      </div>
      {mod.fullHeight ? <ToolFrame src={file} title={title} /> : <SimFrame src={file} title={title} />}
    </div>
  );
}
