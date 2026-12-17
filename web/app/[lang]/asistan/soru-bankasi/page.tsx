import type { Metadata } from "next";
import { bySection, loadQuestionBank, localizeQuestions } from "@/lib/questionBank";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";
import { TheoryRoom } from "./TheoryRoom";
import "./theory.css";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "Teorik Soru Bankası", "Theory Question Bank") };
}

// Herkese açık. Google tablosu aynı sunucu tarafı okuyucuyla yenilenir.
export const revalidate = 300;

export default async function QuestionBankPage() {
  const [bank, lang] = await Promise.all([loadQuestionBank(), getLang()]);
  const questions = localizeQuestions(bySection(bank.questions, "theory"), lang);
  return (
    <TheoryRoom
      key={lang}
      questions={questions}
      sample={bank.origin === "sample"}
      notes={bank.origin === "google" ? bank.notes : []}
    />
  );
}
