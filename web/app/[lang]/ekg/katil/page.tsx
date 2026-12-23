import type { Metadata } from "next";
import { Yarismaci } from "./Yarismaci";

export const metadata: Metadata = { title: "EKG Yarışması", robots: { index: false } };

// Karekodun açtığı sayfa: /ekg/katil?kod=123456. Giriş gerekmez.
export default async function JoinPage({ searchParams }: { searchParams: Promise<{ kod?: string }> }) {
  const kod = ((await searchParams).kod ?? "").replace(/\D/g, "").slice(0, 6);
  return <Yarismaci ilkKod={kod} />;
}
