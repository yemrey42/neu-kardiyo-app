import type { Metadata } from "next";
import { QuestionRoom } from "./QuestionRoom";
import { bySection, loadQuestionBank, localizeQuestions } from "@/lib/questionBank";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";
import { retrySoon } from "@/lib/retrySoon";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "Teorik Soru Bankası", "Theory Question Bank") };
}
// Herkese açık. Sayfa 1,6 MB (1.100+ soru) ve her yenilenişi Vercel'in "Fast Origin Transfer" kotasına yazılır;
// bu yüzden tablo 5 dakikada değil saatte bir okunur.
export const revalidate = 3600;

export default async function QuestionBankPage() {
  const [bank, lang] = await Promise.all([loadQuestionBank({ revalidate }), getLang()]);
  const { origin, notes } = bank;
  if (origin === "sample") await retrySoon();
  const questions = localizeQuestions(bySection(bank.questions, "theory"), lang);
  return (
    <>
      {origin === "sample" && (
        <p className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          {tx(lang, "Soru tablosuna şu an ulaşılamadı; aşağıda örnek sorular gösteriliyor.", "The question sheet cannot be reached right now; sample questions are shown below.")}
          {notes.length > 0 && <span className="mt-1 block text-xs opacity-80">{tx(lang, "Sebep", "Reason")}: {notes.join(" ")}</span>}
        </p>
      )}
      <QuestionRoom questions={questions} lang={lang} home={lang === "en" ? "/en/asistan" : "/asistan"} />
      {origin === "google" && notes.length > 0 && (
        <details className="mt-14 text-xs text-slate-500">
          <summary className="cursor-pointer">{tx(lang, "Tablo notları", "Sheet notes")} ({notes.length})</summary>
          <ul className="mt-2 list-disc pl-5">
            {notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}
