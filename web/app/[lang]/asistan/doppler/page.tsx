import Link from "@/components/LocalLink";
import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { QuestionBank } from "../soru-bankasi/QuestionBank";
import { bySection, loadQuestionBank, localizeQuestions } from "@/lib/questionBank";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";
import { currentUserEmail } from "@/lib/supabaseServer";
import { AssistantGate } from "@/components/TeamGate";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "Doppler Hemodinami Soruları", "Doppler Haemodynamics Questions") };
}
// Google tablosundan (Fotograflar / Videolar, Drive'daki "doppler hemodinami" klasörü) en fazla 5 dakikada bir yenilenir.

export default async function DopplerPage() {
  const lang = await getLang();
  const title = tx(lang, "Doppler Hemodinami Soruları", "Doppler Haemodynamics Questions");
  if (!(await currentUserEmail())) return <AssistantGate next="/asistan/doppler" title={title} />;
  const { questions: all, origin } = await loadQuestionBank();
  const questions = origin === "google" ? localizeQuestions(bySection(all, "doppler"), lang) : [];
  return (
    <>
      <Link href="/asistan" className="mb-3 inline-block text-sm text-brand">{tx(lang, "← Asistan Odası", "← Residents' Room")}</Link>
      <PageTitle tone="sky"
        title={title}
        desc={tx(
          lang,
          `${questions.length} görüntülü soru. Doppler kayıtlarını yorumla, açıklamayla karşılaştır.`,
          `${questions.length} image-based questions. Interpret the Doppler recordings and compare with the explanation. Questions are in Turkish.`,
        )}
      />
      <aside className="mb-6 flex gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-950">
        <span aria-hidden className="text-lg leading-none">📖</span>
        <p>
          {tx(lang, "Bu bölümdeki görseller şu kitaptan alıntılanmıştır ve yalnızca eğitim amacıyla kullanılmaktadır:", "The images in this section are taken from the following book and are used for educational purposes only:")}{" "}
          <cite className="not-italic">
            Argulian E, Soliman-Aboumarie H (ed.). <i>Clinical Applications of Echo Doppler Haemodynamics.</i> Academic Press
            (Elsevier); 2025.
          </cite>{" "}
          {tx(lang, "Her sorunun açıklamasında ilgili bölüm ve şekil belirtilmiştir.", "The relevant chapter and figure are given in each explanation.")}
        </p>
      </aside>
      {questions.length ? (
        <QuestionBank questions={questions} atlas={false} />
      ) : (
        <p className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">{tx(lang, "Sorular şu anda yüklenemedi.", "The questions could not be loaded right now.")}</p>
      )}
    </>
  );
}
