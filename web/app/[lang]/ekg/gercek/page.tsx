import type { Metadata } from "next";
import Link from "@/components/LocalLink";
import { PageTitle } from "@/components/PageTitle";
import { QuestionBank } from "../../asistan/soru-bankasi/QuestionBank";
import { bySection, loadQuestionBank, localizeQuestions } from "@/lib/questionBank";
import { ekgErisimi } from "@/lib/ekgErisim";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";
import { SinifKapisi } from "@/components/ekg/SinifKapisi";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "Gerçek EKG'ler", "Real ECGs"), robots: { index: false } };
}

// Google tablosu "Fotograflar" sekmesi; dosyası Drive'da "EKG" klasöründe olan (ya da Kategori'si EKG ile başlayan) satırlar.
export default async function RealEcgPage() {
  const lang = await getLang();
  const title = tx(lang, "Gerçek EKG'ler", "Real ECGs");
  const back = <Link href="/ekg/okuma" className="mb-3 inline-block text-sm text-brand">{tx(lang, "← EKG okuma", "← ECG reading")}</Link>;
  if (!(await ekgErisimi())) {
    return <SinifKapisi next="/ekg/gercek" title={title} text={tx(lang, "Kliniğimizde çekilmiş, kimlik bilgileri silinmiş EKG'ler. Staj grubunuza verilen şifreyle girin.", "De-identified ECGs recorded in our clinic. Enter with the password given to your clerkship group.")} />;
  }
  const { questions: all, origin } = await loadQuestionBank();
  const questions = origin === "google" ? localizeQuestions(bySection(all, "ekg"), lang) : [];
  return (
    <>
      {back}
      <PageTitle tone="emerald" title={title} desc={tx(lang, `${questions.length} gerçek EKG. Önce kendin oku, sonra açıklamayla karşılaştır.`, `${questions.length} real ECGs. Read each one yourself first, then compare with the explanation.`)} />
      {questions.length ? (
        <QuestionBank questions={questions} atlas={false} />
      ) : (
        <p className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-600">
          {tx(lang, "EKG'ler hazırlanıyor. Bu sırada ", "The ECGs are being prepared. Meanwhile, ")}
          <Link href="/ekg/okuma" className="font-medium text-brand">{tx(lang, "500 EKG'lik okuma bölümünü", "try the 500 practice ECGs")}</Link>
          {tx(lang, " çözebilirsin.", ".")}
        </p>
      )}
    </>
  );
}
