import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { LiteratureView } from "@/components/LiteratureView";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";
import { TOPICS } from "@/lib/pubmed";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "Güncel Literatür", "Current Literature") };
}
// PubMed yanıtları 3 saat önbellekte kalır (lib/pubmed.ts); sayfa da o sıklıkta yenilenir.
export const revalidate = 86400;

// Ziyaretçi /literatur?konu=… adresini görür; proxy.ts içeride buraya yönlendirir. Konular ilk ziyarette üretilip önbelleğe alınır.
export function generateStaticParams() {
  return [];
}

export default async function LiteratureTopicPage({ params }: { params: Promise<{ konu: string }> }) {
  const { konu } = await params;
  if (!TOPICS.some((t) => t.slug === konu)) notFound();
  return <LiteratureView konu={konu} />;
}
