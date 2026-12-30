import type { Metadata } from "next";
import Link from "@/components/LocalLink";
import { TeamGate } from "@/components/TeamGate";
import { currentUserEmail } from "@/lib/supabaseServer";
import { bySection, loadQuestionBank, localizeQuestions } from "@/lib/questionBank";
import { ekgBankasiDilde } from "@/lib/ekgBankasi";
import { kisiMetni, type OyunSoru } from "@/lib/ekgOyun";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";
import { YarismaYonet } from "./YarismaYonet";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "EKG Yarışması Yönetimi", "ECG Quiz Management"), robots: { index: false } };
}
export const dynamic = "force-dynamic";

export default async function HostPage() {
  const lang = await getLang();
  if (!(await currentUserEmail())) {
    return <TeamGate next="/ekg/yarisma" title={tx(lang, "Canlı EKG yarışması", "Live ECG quiz")} text={tx(lang, "Yarışmayı ekip üyeleri açar. E-posta ve şifrenizle giriş yapın.", "Quizzes are hosted by team members. Sign in with your email and password.")} note={tx(lang, "Vizite katılmak için girişe gerek yok: karekodu okutun ya da EKG Odası'ndan kodu girin.", "No sign-in is needed to join the rounds: scan the QR code or enter the code from the ECG Room.")} />;
  }
  const { questions, origin } = await loadQuestionBank();
  const gercek = (origin === "google" ? localizeQuestions(bySection(questions, "ekg"), lang) : []).flatMap((q) => {
    const id = q.media?.type === "image" ? q.media.src.match(/[?&]id=([A-Za-z0-9_-]+)/)?.[1] : undefined;
    if (!id) return [];
    const soru: OyunSoru = { metin: q.text, secenekler: q.options.map((o) => ({ h: o.letter, m: o.text })), dogru: q.correct, aciklama: q.explanation, gorsel: `drive:${id}` };
    return [{ id: q.id, konu: q.category.replace(/^E[KC]G\s*[-–:]\s*/i, ""), soru }];
  });
  const banka = ekgBankasiDilde(lang).map((e) => ({
    id: `banka-${e.no}`,
    konu: e.konuAd ?? e.konu,
    zor: e.zor,
    soru: { metin: `${kisiMetni(lang, e.yas, e.c)}. ${e.metin}`, secenekler: e.sec.map((m, i) => ({ h: "ABCD"[i], m })), dogru: "ABCD"[e.dogru], aciklama: e.aciklama, gorsel: `banka:${e.no}` } satisfies OyunSoru,
  }));
  return (
    <>
      <Link href="/ekg" className="mb-3 inline-block text-sm text-brand">{tx(lang, "← EKG Odası", "← ECG Room")}</Link>
      <YarismaYonet gercek={gercek} banka={banka} />
    </>
  );
}
