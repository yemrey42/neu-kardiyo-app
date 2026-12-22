import type { Metadata } from "next";
import Link from "@/components/LocalLink";
import { TeamGate } from "@/components/TeamGate";
import { currentUserEmail } from "@/lib/supabaseServer";
import { bySection, loadQuestionBank } from "@/lib/questionBank";
import { ekgBankasi } from "@/lib/ekgBankasi";
import type { OyunSoru } from "@/lib/ekgOyun";
import { YarismaYonet } from "./YarismaYonet";

export const metadata: Metadata = { title: "EKG Yarışması Yönetimi", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function HostPage() {
  if (!(await currentUserEmail())) {
    return <TeamGate next="/ekg/yarisma" title="Canlı EKG yarışması" text="Yarışmayı ekip üyeleri açar. E-posta ve şifrenizle giriş yapın." note="Yarışmaya katılmak için girişe gerek yok: karekodu okutun ya da EKG Odası'ndan kodu girin." />;
  }
  const { questions, origin } = await loadQuestionBank();
  const gercek = (origin === "google" ? bySection(questions, "ekg") : []).flatMap((q) => {
    const id = q.media?.type === "image" ? q.media.src.match(/[?&]id=([A-Za-z0-9_-]+)/)?.[1] : undefined;
    if (!id) return [];
    const soru: OyunSoru = { metin: q.text, secenekler: q.options.map((o) => ({ h: o.letter, m: o.text })), dogru: q.correct, aciklama: q.explanation, gorsel: `drive:${id}` };
    return [{ id: q.id, konu: q.category.replace(/^EKG\s*[-–:]\s*/i, ""), soru }];
  });
  const banka = ekgBankasi.map((e) => ({
    id: `banka-${e.no}`,
    konu: e.konu,
    zor: e.zor,
    soru: { metin: `${e.yas} yaş, ${e.c === "K" ? "kadın" : "erkek"}. ${e.metin}`, secenekler: e.sec.map((m, i) => ({ h: "ABCD"[i], m })), dogru: "ABCD"[e.dogru], aciklama: e.aciklama, gorsel: `banka:${e.no}` } satisfies OyunSoru,
  }));
  return (
    <>
      <Link href="/ekg" className="mb-3 inline-block text-sm text-brand">← EKG Odası</Link>
      <YarismaYonet gercek={gercek} banka={banka} />
    </>
  );
}
