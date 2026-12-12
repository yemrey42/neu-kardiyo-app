import Link from "@/components/LocalLink";
import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { bySection, loadQuestionBank, localizeQuestions } from "@/lib/questionBank";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";
import { questionsToCases } from "@/lib/questionTypes";
import { CaseLibrary } from "./CaseLibrary";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "Kliniğimizden Vakalar", "Cases from Our Clinic") };
}
// Google tablosundan (Fotograflar / Videolar, Drive'daki "Neu vakalar" klasörü) en fazla 5 dakikada bir yenilenir.
export const revalidate = 300;

export default async function CasesPage() {
  const [{ questions, origin }, lang] = await Promise.all([loadQuestionBank(), getLang()]);
  const cases = origin === "google" ? questionsToCases(localizeQuestions(bySection(questions, "neu"), lang)).reverse() : [];
  return (
    <>
      <Link href="/asistan" className="mb-3 inline-block text-sm text-brand">{tx(lang, "← Asistan Odası", "← Residents' Room")}</Link>
      <PageTitle tone="rose"
        title={tx(lang, "Kliniğimizden Vakalar", "Cases from Our Clinic")}
        desc={tx(lang, "Kliniğimizde karşılaştığımız vakaların görüntü ve videoları. Önce kendi yorumunu yap, sonra cevabı ve açıklamayı aç.", "Images and videos of cases we have seen in our clinic. Make your own interpretation first, then reveal the answer and explanation.")}
      />
      {cases.length ? (
        <CaseLibrary cases={cases} />
      ) : (
        <p className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">{tx(lang, "Yeni vakalar yakında eklenecek.", "New cases will be added soon.")}</p>
      )}
    </>
  );
}
