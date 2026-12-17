import type { BankQuestion, Letter } from "@/lib/questionTypes";
import type { Progress } from "./progress";

export const STREAK_MS = 30_000;
export const EXAM_MS = 60_000;
export type Mode = "streak" | "practice" | "exam";
export type Filters = { topics: string[]; mistakes: boolean; count: number };
export const defaults: Filters = { topics: [], mistakes: false, count: 20 };

export function selectPool(questions: BankQuestion[], mode: Mode, f: Filters, p: Progress) {
  // A ranked streak always draws from the entire theory bank, including on retry.
  if (mode === "streak") return questions;
  return questions.filter(
    (q) => (!f.topics.length || f.topics.includes(q.category)) && (!f.mistakes || p.q[q.id]?.last === 0),
  );
}

export function shuffle(questions: BankQuestion[]) {
  const copy = questions.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
export type Round = {
  mode: Mode;
  qs: BankQuestion[];
  answers: (Letter | null)[];
  expired: Set<number>;
  flags: Set<number>;
  index: number;
  player: string;
  previousBest: number;
  started: number;
  deadline: number | null;
  ended: number | null;
  timeUp: boolean;
};
export function createRound(
  mode: Mode,
  pool: BankQuestion[],
  count: number,
  player: string,
  previousBest: number,
): Round {
  const qs = shuffle(pool).slice(0, mode === "streak" ? pool.length : count);
  const started = Date.now();
  return {
    mode,
    qs,
    answers: qs.map(() => null),
    expired: new Set(),
    flags: new Set(),
    index: 0,
    player: mode === "streak" ? player : "",
    previousBest,
    started,
    deadline: mode === "streak" ? started + STREAK_MS : mode === "exam" ? started + EXAM_MS * qs.length : null,
    ended: null,
    timeUp: false,
  };
}
export function results(r: Round) {
  const seen = r.qs.map((_, i) => i).filter((i) => r.mode === "exam" || r.answers[i] || r.expired.has(i));
  const wrong = seen.filter((i) => r.answers[i] && r.answers[i] !== r.qs[i].correct);
  const correct = seen.filter((i) => r.answers[i] === r.qs[i].correct).length;
  const blank = seen.length - correct - wrong.length;
  return { seen, wrong, correct, blank, rate: seen.length ? Math.round((100 * correct) / seen.length) : 0 };
}
export function pastLast(r: Round) {
  return (
    r.index === r.qs.length - 1 ||
    (r.mode === "streak" && !!r.answers[r.index] && r.answers[r.index] !== r.qs[r.index].correct)
  );
}
export function jump(r: Round, index: number): Round {
  if (index < 0 || index >= r.qs.length) return r;
  return { ...r, index, deadline: r.mode === "streak" ? Date.now() + STREAK_MS : r.deadline };
}
export function submitAnswer(r: Round, letter: Letter): Round {
  if (
    r.ended ||
    (r.mode !== "exam" && r.answers[r.index]) ||
    !r.qs[r.index].options.some((o) => o.letter === letter)
  )
    return r;
  const answers = r.answers.slice();
  answers[r.index] = answers[r.index] === letter ? null : letter;
  return { ...r, answers, deadline: r.mode === "exam" ? r.deadline : null };
}
export function boardAnswers(r: Round) {
  return r.qs.flatMap((q, i) => (r.answers[i] || r.expired.has(i) ? [{ id: q.id, a: r.answers[i] }] : []));
}
export function formatTime(s: number) {
  return [Math.floor(s / 60), s % 60].map((n) => String(n).padStart(2, "0")).join(":");
}
