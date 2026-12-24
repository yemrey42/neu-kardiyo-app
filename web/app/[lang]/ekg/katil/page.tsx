import type { Metadata } from "next";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";
import { Yarismaci } from "./Yarismaci";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "EKG Yarışması", "ECG Quiz"), robots: { index: false } };
}

// Karekodun açtığı sayfa: /ekg/katil?kod=123456. Giriş gerekmez.
export default async function JoinPage({ searchParams }: { searchParams: Promise<{ kod?: string }> }) {
  const kod = ((await searchParams).kod ?? "").replace(/\D/g, "").slice(0, 6);
  return <Yarismaci ilkKod={kod} />;
}
