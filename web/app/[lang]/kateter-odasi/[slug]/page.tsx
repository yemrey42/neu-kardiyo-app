import type { Metadata } from "next";
import Link from "@/components/LocalLink";
import { notFound } from "next/navigation";
import { educationTools } from "@/lib/content";
import { ToolFrame } from "@/components/ToolFrame";
import { getLang } from "@/lib/lang";
import { pick, tx } from "@/lib/i18n";

const frameTools = educationTools.filter((t) => t.file);

export function generateStaticParams() {
  return frameTools.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const lang = await getLang();
  const tool = frameTools.find((t) => t.slug === slug);
  return { title: tool ? pick(lang, tool.title, tool.titleEn) : tx(lang, "Kateter Odası", "Cath Lab") };
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = frameTools.find((t) => t.slug === slug);
  if (!tool?.file) notFound();
  const lang = await getLang();
  const file = pick(lang, tool.file, tool.fileEn);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/kateter-odasi" className="text-sm text-brand">{tx(lang, "← Kateter Odası", "← Cath Lab")}</Link>
        <a href={file} target="_blank" rel="noopener" className="text-sm text-slate-500 hover:text-brand">
          {tx(lang, "Tam ekran aç ↗", "Open full screen ↗")}
        </a>
      </div>
      <ToolFrame src={file} title={pick(lang, tool.title, tool.titleEn)} />
    </div>
  );
}
