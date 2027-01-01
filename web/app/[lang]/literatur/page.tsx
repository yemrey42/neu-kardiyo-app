import type { Metadata } from "next";
import { LiteratureView } from "@/components/LiteratureView";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "Güncel Literatür", "Current Literature") };
}
// PubMed yanıtları 3 saat önbellekte kalır (lib/pubmed.ts); sayfa da o sıklıkta yenilenir.
export const revalidate = 86400;

export default function LiteraturePage() {
  return <LiteratureView />;
}
