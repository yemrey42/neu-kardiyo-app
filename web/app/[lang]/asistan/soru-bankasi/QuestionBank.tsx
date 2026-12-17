"use client";

import { ShareButton } from "@/components/ShareButton";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { BankQuestion, Letter, QuestionKind } from "@/lib/questionTypes";
import { StreakLeaders as Leaders, type Leader } from "@/components/StreakLeaders";
import { clearProgress, loadProgress, recordAnswer, saveProgress, type Progress } from "./progress";
import { useLang, useT } from "@/lib/useLang";

type Mode = "pratik" | "sinav" | "seri";

const MODES: { id: Mode; title: string; desc: string; titleEn: string; descEn: string; icon: React.ReactNode }[] = [
  {
    id: "pratik",
    title: "Pratik",
    titleEn: "Practice",
    descEn: "Tap a structure on the heart model and answer its questions. The explanation appears straight away.",
    desc: "Kalp modelinde bir yapıya dokun, o yapının sorularını çöz. Açıklama hemen gelir.",
    icon: <path d="M4 12h3l2-6 4 12 2-6h5" />,
  },
  {
    id: "seri",
    title: "Seri",
    titleEn: "Streak",
    descEn: "Keep going until your first wrong answer. Try to beat your longest streak.",
    desc: "İlk yanlışa kadar devam. En uzun doğru serini geçmeye çalış.",
    icon: <path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z" />,
  },
  {
    id: "sinav",
    title: "Sınav",
    titleEn: "Exam",
    descEn: "The clock runs and answers are revealed at the end. You can flag questions and come back to them.",
    desc: "Süre işler, cevaplar sonda açılır. Soruları işaretleyip geri dönebilirsin.",
    icon: (
      <>
        <circle cx="12" cy="13" r="8" />
        <path d="M12 9v4l3 2M10 2h4" />
      </>
    ),
  },
];

const KIND_LABEL: Record<QuestionKind, [string, string]> = { text: ["Metin", "Text"], photo: ["Fotoğraflı", "Image"], video: ["Videolu", "Video"] };
const SECONDS_PER_QUESTION = 60;
/** Sıralamalı seride soru başına süre (sn). Süre dolarsa seri bozulmadan sonraki soruya geçilir. */
const RANKED_SECONDS = 30;
const NAME_KEY = "neu-seri-isim";


type Session = {
  mode: Mode;
  qs: BankQuestion[];
  answers: (Letter | null)[];
  revealed: boolean[];
  flagged: boolean[];
  index: number;
  startedAt: number;
  endsAt: number | null;
  finishedAt: number | null;
  streak: number;
  /** Sıralamalı seride oyuncunun isim/rumuzu. */
  player?: string;
  timedOut: boolean[];
  qStart: number;
};

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const countBy = <T,>(items: T[], key: (t: T) => string) =>
  items.reduce<Record<string, number>>((acc, it) => ((acc[key(it)] = (acc[key(it)] ?? 0) + 1), acc), {});

function Icon({ children, className = "h-6 w-6" }: { children: React.ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {children}
    </svg>
  );
}

function Ring({ value, size = 120, label }: { value: number; size?: number; label?: string }) {
  const en = useLang() === "en";
  const pct = en ? `${Math.round(value * 100)}%` : `%${Math.round(value * 100)}`;
  const r = size / 2 - 9;
  const c = 2 * Math.PI * r;
  const color = value >= 0.7 ? "#059669" : value >= 0.5 ? "#d97706" : "#b91c1c";
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={pct}>
      <circle cx={size / 2} cy={size / 2} r={r} stroke="#e2e8f0" strokeWidth={9} fill="none" />
      {value > 0 && <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={color}
        strokeWidth={9}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={`${c * value} ${c}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{ transition: "stroke-dasharray .6s ease" }}
      />}
      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" className="fill-slate-900" fontSize={size / 4.4} fontWeight={700}>
        {pct}
      </text>
      {label && (
        <text x="50%" y={size / 2 + size / 5.5} textAnchor="middle" className="fill-slate-500" fontSize={size / 11}>
          {label}
        </text>
      )}
    </svg>
  );
}

function Chip({ on, onClick, children, disabled }: { on: boolean; onClick: () => void; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={on}
      className={`rounded-full border px-3 py-1.5 text-sm transition disabled:opacity-40 ${
        on ? "border-brand bg-brand text-white shadow-sm" : "border-slate-300 bg-white text-slate-700 hover:border-brand"
      }`}
    >
      {children}
    </button>
  );
}

function fmtTime(sec: number) {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

// ---------------------------------------------------------------------------

export function QuestionBank({ questions, atlas = true, ranked = false }: { questions: BankQuestion[]; atlas?: boolean; ranked?: boolean }) {
  const t = useT();
  const en = useLang() === "en";
  const [progress, setProgress] = useState<Progress>({ q: {}, bestStreak: 0, sessions: 0 });
  useEffect(() => setProgress(loadProgress()), []);
  const updateProgress = useCallback((fn: (p: Progress) => Progress) => {
    setProgress((p) => {
      const next = fn(p);
      saveProgress(next);
      return next;
    });
  }, []);

  const [mode, setMode] = useState<Mode>("pratik");
  const kindsAvailable = useMemo(() => (["text", "photo", "video"] as QuestionKind[]).filter((k) => questions.some((q) => q.kind === k)), [questions]);
  const [kinds, setKinds] = useState<QuestionKind[]>(kindsAvailable);
  const [cats, setCats] = useState<string[]>([]); // boş = tümü
  const [count, setCount] = useState<number>(20);
  const [onlyWrong, setOnlyWrong] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [askName, setAskName] = useState(false);
  const [player, setPlayer] = useState("");
  useEffect(() => {
    let saved = "";
    try {
      saved = window.localStorage.getItem(NAME_KEY) ?? "";
    } catch {}
    setPlayer(saved);
    // "Seriye başla" bağlantısı (?seri=1): Seri seçili ve isim/rumuz kutusu açık gelir.
    if (ranked && new URLSearchParams(window.location.search).get("seri") === "1") {
      setMode("seri");
      setAskName(true);
    }
  }, [ranked]);

  const byKind = useMemo(() => questions.filter((q) => kinds.includes(q.kind)), [questions, kinds]);
  const categories = useMemo(() => Object.entries(countBy(byKind, (q) => q.category)).sort((a, b) => a[0].localeCompare(b[0], "tr")), [byKind]);
  const wrongIds = useMemo(() => new Set(Object.entries(progress.q).filter(([, s]) => s.last === 0).map(([id]) => id)), [progress]);
  const pool = useMemo(
    () => byKind.filter((q) => (!cats.length || cats.includes(q.category)) && (!onlyWrong || wrongIds.has(q.id))),
    [byKind, cats, onlyWrong, wrongIds],
  );
  const take = mode === "seri" ? pool.length : Math.min(count, pool.length);

  const start = useCallback(
    (m: Mode, list: BankQuestion[], n: number, name?: string) => {
      const qs = shuffle(list).slice(0, n);
      if (!qs.length) return;
      if (window.location.search) window.history.replaceState(null, "", window.location.pathname);
      const now = Date.now();
      setSession({
        mode: m,
        qs,
        answers: qs.map(() => null),
        revealed: qs.map(() => false),
        flagged: qs.map(() => false),
        index: 0,
        startedAt: now,
        endsAt: m === "sinav" ? now + qs.length * SECONDS_PER_QUESTION * 1000 : null,
        finishedAt: null,
        streak: 0,
        player: m === "seri" ? name : undefined,
        timedOut: qs.map(() => false),
        qStart: now,
      });
      setAskName(false);
      updateProgress((p) => ({ ...p, sessions: p.sessions + 1 }));
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [updateProgress],
  );

  // Paylaşılan soru linki (?soru=<id>): o soru tek başına pratik olarak açılır.
  const sharedOpened = useRef(false);
  useEffect(() => {
    if (sharedOpened.current) return;
    const id = new URLSearchParams(window.location.search).get("soru");
    const q = id ? questions.find((x) => x.id === id) : undefined;
    if (q) {
      sharedOpened.current = true;
      start("pratik", [q], 1);
    }
  }, [questions, start]);

  if (session && !session.finishedAt) {
    return <Player session={session} setSession={setSession} updateProgress={updateProgress} bestStreak={progress.bestStreak} />;
  }
  if (session?.finishedAt) {
    return (
      <Results
        session={session}
        bestStreak={progress.bestStreak}
        onRetryWrong={(wrong) => start("pratik", wrong, wrong.length)}
        onAgain={() => start(session.mode, pool.length ? pool : session.qs, session.mode === "seri" ? pool.length : session.qs.length, session.player)}
        onSetup={() => setSession(null)}
      />
    );
  }

  // ------------------------------- Kurulum ---------------------------------
  const solvedIds = Object.keys(progress.q).filter((id) => questions.some((q) => q.id === id));
  const solvedCorrect = solvedIds.filter((id) => progress.q[id].last === 1).length;
  const wrongAvailable = byKind.filter((q) => wrongIds.has(q.id)).length;
  const startButton = (
    <button
      type="button"
      disabled={!take}
      onClick={() => (ranked && mode === "seri" ? setAskName(true) : start(mode, pool, take))}
      className="rounded-xl bg-brand px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-brand-dark disabled:opacity-40"
    >
      {t(`${MODES.find((m) => m.id === mode)?.title} başlat · ${take} soru`, `Start ${MODES.find((m) => m.id === mode)?.titleEn.toLowerCase()} · ${take} questions`)}
    </button>
  );

  return (
    <div className="space-y-5">
      {/* Genel ilerleme: tek satır */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm">
        <span className="flex items-center gap-3">
          <Ring value={solvedIds.length ? solvedCorrect / solvedIds.length : 0} size={52} />
          <span className="font-semibold text-slate-900">{t("İlerlemen", "Your progress")}</span>
        </span>
        <span className="text-slate-600">
          {t("Çözülen", "Answered")} <b className="tabular-nums text-slate-900">{solvedIds.length}/{questions.length}</b>
        </span>
        <span className="text-slate-600">
          {t("Doğru", "Correct")} <b className="tabular-nums text-slate-900">{solvedCorrect}</b>
        </span>
        <span className="text-slate-600">
          {t("En iyi seri", "Best streak")} <b className="tabular-nums text-slate-900">{progress.bestStreak}</b>
        </span>
        <span className="ml-auto">
          <ResetButton onReset={() => setProgress(clearProgress())} disabled={!solvedIds.length} />
        </span>
      </div>

      <section>
        <div className="grid gap-3 sm:grid-cols-3">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              aria-pressed={mode === m.id}
              className={`group flex gap-3 rounded-2xl border p-4 text-left transition ${
                mode === m.id ? "border-brand bg-red-50/60 ring-2 ring-brand/20" : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${mode === m.id ? "bg-brand text-white" : "bg-slate-100 text-slate-600"}`}>
                <Icon>{m.icon}</Icon>
              </span>
              <span className="block min-w-0">
                <span className="block font-semibold text-slate-900">{en ? m.titleEn : m.title}</span>
                <span className="mt-0.5 block text-sm leading-snug text-slate-600">
                  {m.id === "pratik" && !atlas
                    ? t("Her cevaptan sonra doğrusu, açıklaması ve kaynağı hemen gelir.", "After each answer, the correct option, explanation and source appear straight away.")
                    : en
                      ? m.descEn
                      : m.desc}
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {mode === "pratik" && atlas ? (
        <section className="space-y-3">
          <HeartAtlas questions={questions} onAnswer={(id, ok) => updateProgress((p) => recordAnswer(p, id, ok))} />
          <p className="text-sm text-slate-500">
            {t("Atlasta yeri olmayan sorular da dahil, konudan bağımsız çözmek için", "To answer questions from all topics, including those not on the atlas,")}{" "}
            <button type="button" className="font-medium text-brand underline" onClick={() => start("pratik", byKind, Math.min(20, byKind.length))}>
              {t("karışık pratik başlat", "start mixed practice")}
            </button>
            .
          </p>
        </section>
      ) : (
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-4">
            {startButton}
            <p className="text-sm text-slate-500">
              {!take
                ? t("Bu seçimle soru yok; filtreleri genişlet.", "No questions match this selection; widen the filters.")
                : mode === "sinav"
                  ? t(`Süre ${fmtTime(take * SECONDS_PER_QUESTION)} (soru başına 1 dk)`, `Time ${fmtTime(take * SECONDS_PER_QUESTION)} (1 min per question)`)
                  : mode === "seri"
                    ? ranked
                      ? t(`Soru başına ${RANKED_SECONDS} sn · Rekorun: ${progress.bestStreak}`, `${RANKED_SECONDS} s per question · Your record: ${progress.bestStreak}`)
                      : t(`Rekorun: ${progress.bestStreak}`, `Your record: ${progress.bestStreak}`)
                    : t("Klavye: A–E ile seç, Enter ile ilerle.", "Keyboard: choose with A–E, press Enter to continue.")}
            </p>
          </div>

          {askName && (
            <form
              className="flex flex-wrap items-center gap-2 rounded-xl bg-red-50/60 p-3"
              onSubmit={(e) => {
                e.preventDefault();
                const name = player.replace(/\s+/g, " ").trim().slice(0, 24);
                if (!name) return;
                try {
                  window.localStorage.setItem(NAME_KEY, name);
                } catch {}
                start("seri", pool, take, name);
              }}
            >
              <label htmlFor="seri-isim" className="text-sm font-medium text-slate-700">
                {t("İsim veya rumuz", "Name or nickname")}
              </label>
              <input
                id="seri-isim"
                autoFocus
                required
                maxLength={24}
                value={player}
                onChange={(e) => setPlayer(e.target.value)}
                placeholder={t("ör. Dr. Kalp", "e.g. Dr. Heart")}
                className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand focus:outline-none sm:max-w-xs"
              />
              <button type="submit" disabled={!player.trim()} className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">
                {t("Başla", "Start")}
              </button>
            </form>
          )}

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-slate-100 pt-4 text-sm">
            {mode !== "seri" && (
              <span className="flex flex-wrap items-center gap-2">
                <span className="text-slate-500">{t("Soru sayısı", "Questions")}</span>
                {[10, 20, 40].map((n) => (
                  <Chip key={n} on={count === n} onClick={() => setCount(n)}>
                    {n}
                  </Chip>
                ))}
                <Chip on={count >= 9999} onClick={() => setCount(9999)}>
                  {t("Tümü", "All")}
                </Chip>
              </span>
            )}
            {kindsAvailable.length > 1 && (
              <span className="flex flex-wrap items-center gap-2">
                <span className="text-slate-500">{t("Tür", "Type")}</span>
                {kindsAvailable.map((k) => (
                  <Chip
                    key={k}
                    on={kinds.includes(k)}
                    onClick={() => setKinds((ks) => (ks.includes(k) ? (ks.length > 1 ? ks.filter((x) => x !== k) : ks) : [...ks, k]))}
                  >
                    {KIND_LABEL[k][en ? 1 : 0]}
                  </Chip>
                ))}
              </span>
            )}
            <label className={`flex items-center gap-2 ${wrongAvailable ? "text-slate-700" : "text-slate-400"}`}>
              <input type="checkbox" className="h-4 w-4 accent-brand" checked={onlyWrong} disabled={!wrongAvailable} onChange={(e) => setOnlyWrong(e.target.checked)} />
              {t("Yalnızca yanlışlarım", "Only my wrong answers")} ({wrongAvailable})
            </label>
          </div>

          <details className="group border-t border-slate-100 pt-3 text-sm">
            <summary className="flex cursor-pointer list-none items-center gap-2 text-slate-600">
              <span className="text-xs transition group-open:rotate-90">▶</span>
              {t("Konu:", "Topic:")} <b className="font-medium text-slate-900">{cats.length ? cats.join(", ") : `${t("Tümü", "All")} (${byKind.length})`}</b>
            </summary>
            <div className="mt-3 flex flex-wrap gap-2">
              <Chip on={!cats.length} onClick={() => setCats([])}>
                {t("Tümü", "All")}
              </Chip>
              {categories.map(([c, n]) => (
                <Chip key={c} on={cats.includes(c)} onClick={() => setCats((cs) => (cs.includes(c) ? cs.filter((x) => x !== c) : [...cs, c]))}>
                  {c} <span className="opacity-70">· {n}</span>
                </Chip>
              ))}
            </div>
          </details>
        </section>
      )}
    </div>
  );
}

// ------------------------------- Kalp atlası -------------------------------

type AtlasEntry = { id: string; stem: string; options: [string, string][]; key: string; why: string; source: [string, string] };

export function HeartAtlas({ questions, onAnswer }: { questions: BankQuestion[]; onAnswer: (id: string, correct: boolean) => void }) {
  const t = useT();
  const lang = useLang();
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(720);
  const banks = useMemo(() => {
    const out: Record<string, AtlasEntry[]> = {};
    for (const q of questions) {
      if (q.kind !== "text" || !q.regions) continue;
      const src = q.source ?? "";
      const entry: AtlasEntry = {
        id: q.id,
        stem: q.text,
        options: q.options.map((o) => [o.letter, o.text]),
        key: q.correct,
        why: q.explanation,
        source: [src, /^https?:\/\/\S+$/i.test(src) ? src : ""],
      };
      for (const r of q.regions) (out[r] ??= []).push(entry);
    }
    return out;
  }, [questions]);
  const answerRef = useRef(onAnswer);
  answerRef.current = onAnswer;

  useEffect(() => {
    const send = () => ref.current?.contentWindow?.postMessage({ type: "neu-atlas:init", banks, status: "ready" }, window.location.origin);
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== ref.current?.contentWindow) return;
      const d = e.data as { type?: string; height?: number; qid?: string; correct?: boolean };
      if (d?.type === "neu-atlas:ready") send();
      else if (d?.type === "neu-atlas:height" && typeof d.height === "number") setHeight(Math.max(400, Math.min(2400, d.height)));
      else if (d?.type === "neu-atlas:answer" && typeof d.qid === "string") answerRef.current(d.qid, d.correct === true);
    };
    window.addEventListener("message", onMsg);
    send(); // iframe zaten yüklendiyse
    return () => window.removeEventListener("message", onMsg);
  }, [banks]);

  return (
    <iframe
      ref={ref}
      src={`/simulasyon/kalp-atlasi.html?embed=1${lang === "en" ? "&lang=en" : ""}`}
      title={t("Kalp atlası: yapıya dokun, sorularını çöz", "Heart atlas: tap a structure and answer its questions")}
      className="block w-full rounded-2xl border border-slate-200"
      style={{ height }}
      onLoad={() => ref.current?.contentWindow?.postMessage({ type: "neu-atlas:init", banks, status: "ready" }, window.location.origin)}
    />
  );
}

function ResetButton({ onReset, disabled }: { onReset: () => void; disabled: boolean }) {
  const t = useT();
  const [ask, setAsk] = useState(false);
  if (disabled) return null;
  return ask ? (
    <p className="text-xs text-slate-600">
      {t("İlerleme silinsin mi?", "Delete your progress?")}{" "}
      <button className="font-semibold text-brand" onClick={() => (onReset(), setAsk(false))}>
        {t("Evet, sil", "Yes, delete")}
      </button>{" "}
      ·{" "}
      <button className="underline" onClick={() => setAsk(false)}>
        {t("Vazgeç", "Cancel")}
      </button>
    </p>
  ) : (
    <button className="text-xs text-slate-400 underline hover:text-slate-600" onClick={() => setAsk(true)}>
      {t("İlerlemeyi sıfırla", "Reset progress")}
    </button>
  );
}

// ------------------------------- Soru ekranı -------------------------------

function Player({
  session,
  setSession,
  updateProgress,
  bestStreak,
}: {
  session: Session;
  setSession: React.Dispatch<React.SetStateAction<Session | null>>;
  updateProgress: (fn: (p: Progress) => Progress) => void;
  bestStreak: number;
}) {
  const t = useT();
  const en = useLang() === "en";
  const { mode, qs, index, answers, revealed } = session;
  const q = qs[index];
  const chosen = answers[index];
  const isRevealed = revealed[index];
  const exam = mode === "sinav";
  const timed = mode === "seri" && !!session.player;
  const [now, setNow] = useState(() => Date.now());
  const [pulse, setPulse] = useState(0);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  const finish = useCallback(() => {
    setSession((s) => {
      if (!s || s.finishedAt) return s;
      if (s.mode === "sinav") {
        // Sınav sonunda tüm cevaplar ilerlemeye yazılır
        updateProgress((p) => s.qs.reduce((acc, qq, i) => (s.answers[i] ? recordAnswer(acc, qq.id, s.answers[i] === qq.correct) : acc), p));
      }
      return { ...s, finishedAt: Date.now() };
    });
  }, [setSession, updateProgress]);

  useEffect(() => {
    if (!session.endsAt && !timed) return;
    const t = setInterval(() => setNow(Date.now()), timed ? 200 : 500);
    return () => clearInterval(t);
  }, [session.endsAt, timed]);
  // Sıralamalı seri: süre dolarsa seri bozulmaz, sonraki soruya geçilir.
  const qLeft = timed ? Math.max(0, RANKED_SECONDS - (now - session.qStart) / 1000) : 0;
  useEffect(() => {
    if (!timed || isRevealed || qLeft > 0) return;
    setSession((s) => {
      if (!s || s.finishedAt || s.revealed[s.index] || s.timedOut[s.index]) return s;
      const timedOut = s.timedOut.map((t, i) => (i === s.index ? true : t));
      if (s.index >= s.qs.length - 1) return { ...s, timedOut, finishedAt: Date.now() };
      return { ...s, timedOut, index: s.index + 1, qStart: Date.now() };
    });
  }, [timed, isRevealed, qLeft, setSession]);
  useEffect(() => {
    if (session.endsAt && now >= session.endsAt) finish();
  }, [now, session.endsAt, finish]);

  const goTo = useCallback(
    (i: number) => {
      setConfirmEnd(false);
      setSession((s) => (s ? { ...s, index: Math.max(0, Math.min(s.qs.length - 1, i)), qStart: Date.now() } : s));
      topRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    },
    [setSession],
  );

  const choose = useCallback(
    (letter: Letter) => {
      if (!q.options.some((o) => o.letter === letter)) return;
      if (exam) {
        setSession((s) => (s ? { ...s, answers: s.answers.map((a, i) => (i === s.index ? letter : a)) } : s));
        return;
      }
      if (isRevealed || (timed && qLeft <= 0)) return;
      const correct = letter === q.correct;
      updateProgress((p) => {
        const next = recordAnswer(p, q.id, correct);
        const streak = correct ? session.streak + 1 : 0;
        return { ...next, bestStreak: Math.max(next.bestStreak, streak) };
      });
      if (correct) setPulse((n) => n + 1);
      setSession((s) =>
        s
          ? {
              ...s,
              answers: s.answers.map((a, i) => (i === s.index ? letter : a)),
              revealed: s.revealed.map((r, i) => (i === s.index ? true : r)),
              streak: correct ? s.streak + 1 : 0,
            }
          : s,
      );
    },
    [q, exam, isRevealed, timed, qLeft, session.streak, setSession, updateProgress],
  );

  const next = useCallback(() => {
    if (!exam && !isRevealed) return;
    const seriOver = mode === "seri" && chosen !== q.correct;
    if (seriOver || index === qs.length - 1) {
      if (exam) setConfirmEnd(true);
      else finish();
      return;
    }
    goTo(index + 1);
  }, [exam, isRevealed, mode, chosen, q, index, qs.length, finish, goTo]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toUpperCase();
      if (/^[A-E]$/.test(k)) choose(k as Letter);
      else if (/^[1-5]$/.test(k)) choose("ABCDE"[Number(k) - 1] as Letter);
      else if (e.key === "Enter") {
        e.preventDefault();
        next();
      } else if (exam && e.key === "ArrowRight") goTo(index + 1);
      else if (exam && e.key === "ArrowLeft") goTo(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [choose, next, goTo, exam, index]);

  const remaining = session.endsAt ? (session.endsAt - now) / 1000 : 0;
  const answeredCount = answers.filter(Boolean).length;
  const correctSoFar = qs.filter((qq, i) => revealed[i] && answers[i] === qq.correct).length;
  const seriLost = mode === "seri" && isRevealed && chosen !== q.correct;

  return (
    <div ref={topRef} className="mx-auto max-w-3xl scroll-mt-24">
      {/* Üst bilgi çubuğu */}
      <div className="sticky top-2 z-10 -mx-4 mb-4 border-b border-slate-200 bg-slate-50/90 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:bg-white/90">
        <div className="flex items-center justify-between gap-3 text-sm">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-brand">{en ? MODES.find((m) => m.id === mode)?.titleEn : MODES.find((m) => m.id === mode)?.title}</span>
            <span className="font-medium tabular-nums text-slate-700">
              {mode === "seri" ? t(`${index + 1}. soru`, `Question ${index + 1}`) : `${index + 1} / ${qs.length}`}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {exam ? (
              <span className={`font-mono text-base font-semibold tabular-nums ${remaining < 60 ? "text-brand" : "text-slate-800"}`} aria-label={t("Kalan süre", "Time left")}>
                {fmtTime(remaining)}
              </span>
            ) : (
              <span className="flex items-center gap-1.5 font-semibold text-slate-800" aria-label={t("Doğru serisi", "Correct streak")}>
                <svg key={pulse} viewBox="0 0 24 24" className={`h-5 w-5 ${session.streak ? "fill-brand text-brand" : "fill-slate-200 text-slate-300"} ${pulse ? "animate-[heartbeat_0.8s_ease-in-out]" : ""}`} aria-hidden>
                  <path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z" />
                </svg>
                <span className="tabular-nums">{session.streak}</span>
                {mode === "seri" && <span className="text-xs font-normal text-slate-500">/ {t("rekor", "record")} {Math.max(bestStreak, session.streak)}</span>}
              </span>
            )}
            {timed && !isRevealed && (
              <span className={`font-mono text-base font-semibold tabular-nums ${qLeft <= 10 ? "text-brand" : "text-slate-800"}`} aria-label={t("Bu soru için kalan süre", "Time left for this question")}>
                {Math.ceil(qLeft)} {t("sn", "s")}
              </span>
            )}
            <button type="button" onClick={exam ? () => setConfirmEnd(true) : finish} className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs text-slate-600 hover:border-brand hover:text-brand">
              {t("Bitir", "Finish")}
            </button>
          </div>
        </div>
        {timed && (
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-slate-200" aria-hidden>
            <div
              className={`h-full rounded-full transition-[width] duration-200 ease-linear ${qLeft <= 10 ? "bg-brand" : "bg-violet-500"}`}
              style={{ width: `${isRevealed ? 0 : (qLeft / RANKED_SECONDS) * 100}%` }}
            />
          </div>
        )}
        {mode !== "seri" && (
          <div className="mt-2.5 flex gap-[3px]" aria-hidden>
            {qs.map((qq, i) => {
              const a = answers[i];
              const color =
                exam || !revealed[i]
                  ? a
                    ? "bg-slate-500"
                    : session.flagged[i]
                      ? "bg-amber-400"
                      : "bg-slate-200"
                  : a === qq.correct
                    ? "bg-emerald-500"
                    : "bg-red-500";
              return <span key={qq.id} className={`h-1.5 flex-1 rounded-full transition-colors ${color} ${i === index ? "ring-2 ring-brand/40 ring-offset-1" : ""}`} />;
            })}
          </div>
        )}
      </div>

      {/* Soru kartı */}
      <article key={q.id} className="animate-[qin_.35s_ease-out] rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-600">{q.category}</span>
          {q.kind !== "text" && <span className="rounded-full bg-sky-50 px-2.5 py-1 font-medium text-sky-700">{KIND_LABEL[q.kind][en ? 1 : 0]}</span>}
          {!exam && !timed && (
            <span className="ml-auto">
              <ShareButton
                title={t("Teorik Soru Bankası", "Theory Question Bank")}
                heading={t("🫀 NEÜ Kardiyoloji – Teorik Soru Bankası", "🫀 NEU Cardiology – Theory Question Bank")}
                snippet={q.text}
                url={() => `${location.origin}${location.pathname}?soru=${encodeURIComponent(q.id)}`}
              />
            </span>
          )}
          {exam && (
            <button
              type="button"
              onClick={() => setSession((s) => (s ? { ...s, flagged: s.flagged.map((f, i) => (i === s.index ? !f : f)) } : s))}
              className={`ml-auto rounded-full px-2.5 py-1 font-medium ${session.flagged[index] ? "bg-amber-100 text-amber-800" : "text-slate-500 hover:bg-slate-100"}`}
            >
              {session.flagged[index] ? t("★ İşaretli", "★ Flagged") : t("☆ Sonra bak", "☆ Review later")}
            </button>
          )}
        </div>

        {timed && index > 0 && session.timedOut[index - 1] && !isRevealed && (
          <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">{t("Önceki sorunun süresi doldu; serin devam ediyor.", "Time ran out on the previous question; your streak continues.")}</p>
        )}

        {q.media && <Media media={q.media} />}

        <h2 className="mt-4 whitespace-pre-line text-lg font-semibold leading-relaxed text-slate-900 sm:text-xl">{q.text}</h2>

        <div className="mt-5 space-y-2.5" role="radiogroup" aria-label={t("Seçenekler", "Options")}>
          {q.options.map((o) => {
            const picked = chosen === o.letter;
            const isCorrect = o.letter === q.correct;
            let style = "border-slate-200 bg-white hover:border-brand hover:bg-red-50/40";
            let badge = "bg-slate-100 text-slate-600";
            if (exam && picked) {
              style = "border-brand bg-red-50/70 ring-2 ring-brand/20";
              badge = "bg-brand text-white";
            } else if (!exam && isRevealed) {
              if (isCorrect) {
                style = "border-emerald-400 bg-emerald-50";
                badge = "bg-emerald-600 text-white";
              } else if (picked) {
                style = "border-red-400 bg-red-50 animate-[shake_.35s_ease-in-out]";
                badge = "bg-red-600 text-white";
              } else style = "border-slate-200 bg-white opacity-60";
            }
            return (
              <button
                key={o.letter}
                type="button"
                role="radio"
                aria-checked={picked}
                disabled={!exam && isRevealed}
                onClick={() => choose(o.letter)}
                className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition sm:p-4 ${style}`}
              >
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${badge}`}>{o.letter}</span>
                <span className="min-w-0 pt-0.5 text-slate-800">{o.text}</span>
                {!exam && isRevealed && isCorrect && <span className="ml-auto shrink-0 pt-0.5 text-emerald-700">✓</span>}
                {!exam && isRevealed && picked && !isCorrect && <span className="ml-auto shrink-0 pt-0.5 text-red-700">✕</span>}
              </button>
            );
          })}
        </div>

        {!exam && isRevealed && (
          <div className={`mt-5 animate-[qin_.3s_ease-out] rounded-xl p-4 text-sm ${chosen === q.correct ? "bg-emerald-50 text-emerald-950" : "bg-amber-50 text-amber-950"}`}>
            <p className="font-semibold">{chosen === q.correct ? t("Doğru!", "Correct!") : t(`Doğru cevap: ${q.correct}`, `Correct answer: ${q.correct}`)}</p>
            {q.explanation && <p className="mt-1 whitespace-pre-line leading-relaxed">{q.explanation}</p>}
            {q.source && <p className="mt-2 text-xs opacity-70">{t("Kaynak", "Source")}: {q.source}</p>}
          </div>
        )}

        {/* Alt düğmeler */}
        <div className="mt-6 flex items-center justify-between gap-3">
          {exam ? (
            <button type="button" disabled={index === 0} onClick={() => goTo(index - 1)} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm disabled:opacity-30">
              {t("← Önceki", "← Previous")}
            </button>
          ) : (
            <span className="text-sm tabular-nums text-slate-500">{mode === "pratik" ? t(`${correctSoFar} doğru`, `${correctSoFar} correct`) : ""}</span>
          )}
          {(exam || isRevealed) && (
            <button type="button" onClick={next} className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark">
              {seriLost
                ? t("Sonucu gör", "See result")
                : index === qs.length - 1
                  ? exam
                    ? t("Sınavı bitir", "Finish exam")
                    : t("Sonucu gör", "See result")
                  : t("Sonraki →", "Next →")}
            </button>
          )}
        </div>
      </article>

      {exam && confirmEnd && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <span>
            {qs.length - answeredCount > 0 ? t(`${qs.length - answeredCount} soru boş. `, `${qs.length - answeredCount} unanswered. `) : ""}
            {t("Sınavı bitirmek istiyor musun?", "Do you want to finish the exam?")}
          </span>
          <span className="flex gap-2">
            <button onClick={() => setConfirmEnd(false)} className="rounded-lg border border-amber-300 px-3 py-1.5">
              {t("Devam et", "Continue")}
            </button>
            <button onClick={finish} className="rounded-lg bg-brand px-3 py-1.5 font-semibold text-white">
              {t("Bitir ve değerlendir", "Finish and score")}
            </button>
          </span>
        </div>
      )}

      {exam && (
        <nav className="mt-5 rounded-2xl border border-slate-200 bg-white p-4" aria-label={t("Soru haritası", "Question map")}>
          <p className="mb-3 text-xs text-slate-500">
            {answeredCount}/{qs.length} {t("cevaplandı · ← → ile gezin", "answered · use ← → to move")}
          </p>
          <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-10">
            {qs.map((qq, i) => (
              <button
                key={qq.id}
                onClick={() => goTo(i)}
                className={`relative h-9 rounded-lg text-xs font-semibold tabular-nums transition ${
                  i === index ? "ring-2 ring-brand" : ""
                } ${answers[i] ? "bg-slate-700 text-white" : session.flagged[i] ? "bg-amber-200 text-amber-900" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
              >
                {i + 1}
                {session.flagged[i] && <span className="absolute -right-1 -top-1.5 text-[11px] text-amber-500" aria-label={t("işaretli", "flagged")}>★</span>}
              </button>
            ))}
          </div>
        </nav>
      )}
    </div>
  );
}

export function Media({ media }: { media: NonNullable<BankQuestion["media"]> }) {
  const t = useT();
  const [zoom, setZoom] = useState(false);
  const [failed, setFailed] = useState(false);
  if (failed) return <p className="mt-4 rounded-xl bg-slate-100 p-6 text-center text-sm text-slate-500">{t("Görsel yüklenemedi.", "The image could not be loaded.")}</p>;
  if (media.type === "image") {
    return (
      <>
        <button type="button" onClick={() => setZoom(true)} className="mt-4 block w-full overflow-hidden rounded-xl bg-slate-900" aria-label={t("Görseli büyüt", "Enlarge image")}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={media.src} alt={t("Soru görseli", "Question image")} className="mx-auto max-h-[420px] w-auto object-contain" onError={() => setFailed(true)} />
        </button>
        {zoom && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4" onClick={() => setZoom(false)} role="dialog" aria-label={t("Büyük görsel", "Large image")}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={media.src} alt={t("Soru görseli", "Question image")} className="max-h-full max-w-full object-contain" />
          </div>
        )}
      </>
    );
  }
  if (media.type === "video") {
    return <video src={media.src} controls loop playsInline preload="metadata" className="mt-4 w-full rounded-xl bg-black" onError={() => setFailed(true)} />;
  }
  return (
    <div className="mt-4 aspect-video overflow-hidden rounded-xl bg-black">
      <iframe src={media.src} title={t("Soru videosu", "Question video")} allow="autoplay" className="h-full w-full" />
    </div>
  );
}

// ------------------------------- Sonuç ekranı ------------------------------

function Results({
  session,
  bestStreak,
  onRetryWrong,
  onAgain,
  onSetup,
}: {
  session: Session;
  bestStreak: number;
  onRetryWrong: (qs: BankQuestion[]) => void;
  onAgain: () => void;
  onSetup: () => void;
}) {
  const t = useT();
  const { mode, qs, answers } = session;
  const [onlyWrong, setOnlyWrong] = useState(true);
  const [board, setBoard] = useState<{ top: Leader[]; saved: boolean } | null>(null);
  const sent = useRef(false);
  useEffect(() => {
    if (mode !== "seri" || !session.player || sent.current) return;
    sent.current = true;
    const played = qs
      .map((qq, i) => (session.revealed[i] ? { id: qq.id, a: answers[i] } : session.timedOut[i] ? { id: qq.id, a: null } : null))
      .filter(Boolean);
    fetch("/api/seri", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: session.player, answers: played }) })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setBoard({ top: d.top ?? [], saved: !!d.saved }))
      .catch(() => {});
  }, [mode, qs, answers, session]);
  // Seri ve pratikte yalnızca görülen sorular sayılır
  const seenIdx = qs.map((_, i) => i).filter((i) => mode === "sinav" || session.revealed[i]);
  const correct = seenIdx.filter((i) => answers[i] === qs[i].correct);
  const wrong = seenIdx.filter((i) => answers[i] !== qs[i].correct);
  const total = mode === "sinav" ? qs.length : seenIdx.length;
  const ratio = total ? correct.length / total : 0;
  const secs = ((session.finishedAt ?? Date.now()) - session.startedAt) / 1000;
  const byCat = Object.entries(
    seenIdx.reduce<Record<string, { ok: number; n: number }>>((acc, i) => {
      const c = qs[i].category;
      acc[c] = acc[c] ?? { ok: 0, n: 0 };
      acc[c].n++;
      if (answers[i] === qs[i].correct) acc[c].ok++;
      return acc;
    }, {}),
  ).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n);
  const list = onlyWrong ? wrong : seenIdx;
  const streakRun = mode === "seri" ? correct.length : 0;
  const message =
    mode === "seri"
      ? streakRun >= bestStreak && streakRun > 0
        ? t("Yeni rekor!", "New record!")
        : t(`Serin ${streakRun} doğruda bitti.`, `Your streak ended at ${streakRun} correct.`)
      : ratio >= 0.85
        ? t("Harika iş.", "Great work.")
        : ratio >= 0.6
          ? t("İyi gidiyorsun.", "You're doing well.")
          : t("Tekrar etmeye değer konular var.", "Some topics are worth reviewing.");

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="flex flex-col items-center gap-6 rounded-2xl border border-slate-200 bg-white p-6 text-center sm:flex-row sm:text-left">
        {mode === "seri" ? (
          <div className="flex h-[136px] w-[136px] shrink-0 flex-col items-center justify-center rounded-full bg-red-50">
            <span className="text-5xl font-bold text-brand">{streakRun}</span>
            <span className="text-xs text-slate-500">{t("doğru seri", "correct streak")}</span>
          </div>
        ) : (
          <Ring value={ratio} size={136} />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-2xl font-bold text-slate-900">{message}</p>
          <p className="mt-1 text-slate-600">
            {mode === "seri"
              ? t(`Rekorun: ${bestStreak}`, `Your record: ${bestStreak}`)
              : `${correct.length} ${t("doğru", "correct")} · ${wrong.length - (mode === "sinav" ? qs.filter((_, i) => !answers[i]).length : 0)} ${t("yanlış", "wrong")}${
                  mode === "sinav" ? ` · ${qs.filter((_, i) => !answers[i]).length} ${t("boş", "unanswered")}` : ""
                }`}
            {" · "}
            {fmtTime(secs)}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
            {wrong.length > 0 && (
              <button onClick={() => onRetryWrong(wrong.map((i) => qs[i]))} className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
                {t("Yanlışları tekrar çöz", "Retry wrong answers")} ({wrong.length})
              </button>
            )}
            <button onClick={onAgain} className="rounded-xl border border-slate-300 px-4 py-2 text-sm hover:border-brand">
              {t("Yeni test", "New test")}
            </button>
            <button onClick={onSetup} className="rounded-xl border border-slate-300 px-4 py-2 text-sm hover:border-brand">
              {t("Ayarlara dön", "Back to settings")}
            </button>
          </div>
        </div>
      </section>

      {board && board.top.length > 0 && (
        <section className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-5">
          <h2 className="font-semibold text-slate-900">{t("Seri liderleri", "Streak leaders")}</h2>
          <Leaders top={board.top} me={session.player} />
        </section>
      )}

      {byCat.length > 1 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold">{t("Konulara göre", "By topic")}</h2>
          <ul className="mt-4 space-y-3">
            {byCat.map(([c, { ok, n }]) => (
              <li key={c} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 text-sm">
                <span className="truncate text-slate-700">{c}</span>
                <span className="tabular-nums text-slate-500">
                  {ok}/{n}
                </span>
                <div className="col-span-2 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className={`h-full rounded-full ${ok / n >= 0.7 ? "bg-emerald-500" : ok / n >= 0.5 ? "bg-amber-500" : "bg-red-500"}`} style={{ width: `${Math.max(4, (ok / n) * 100)}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {seenIdx.length > 0 && (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">{t("Soruların üzerinden geç", "Review the questions")}</h2>
            <div className="flex gap-2">
              <Chip on={onlyWrong} onClick={() => setOnlyWrong(true)}>
                {t("Yanlış / boş", "Wrong / unanswered")}
              </Chip>
              <Chip on={!onlyWrong} onClick={() => setOnlyWrong(false)}>
                {t("Tümü", "All")}
              </Chip>
            </div>
          </div>
          {!list.length && <p className="rounded-2xl bg-emerald-50 p-5 text-sm text-emerald-900">{t("Yanlışın yok.", "No wrong answers.")}</p>}
          <ol className="space-y-3">
            {list.map((i) => {
              const qq = qs[i];
              const a = answers[i];
              const ok = a === qq.correct;
              return (
                <li key={qq.id}>
                  <details className="group rounded-2xl border border-slate-200 bg-white p-4 open:shadow-sm">
                    <summary className="flex cursor-pointer list-none items-start gap-3">
                      <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${ok ? "bg-emerald-500" : a ? "bg-red-500" : "bg-slate-400"}`}>
                        {ok ? "✓" : a ? "✕" : "–"}
                      </span>
                      <span className="min-w-0 flex-1 text-sm text-slate-800">{qq.text}</span>
                      <span className="shrink-0 text-xs text-slate-400 group-open:rotate-180">▾</span>
                    </summary>
                    <div className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-sm">
                      {qq.media && <Media media={qq.media} />}
                      <p>
                        <span className="text-slate-500">{t("Senin cevabın: ", "Your answer: ")}</span>
                        {a ? `${a}) ${qq.options.find((o) => o.letter === a)?.text ?? ""}` : t("boş", "unanswered")}
                      </p>
                      <p className="text-emerald-800">
                        <span className="text-slate-500">{t("Doğru: ", "Correct: ")}</span>
                        {qq.correct}) {qq.options.find((o) => o.letter === qq.correct)?.text}
                      </p>
                      {qq.explanation && <p className="whitespace-pre-line leading-relaxed text-slate-700">{qq.explanation}</p>}
                      {qq.source && <p className="text-xs text-slate-500">{t("Kaynak", "Source")}: {qq.source}</p>}
                    </div>
                  </details>
                </li>
              );
            })}
          </ol>
        </section>
      )}
    </div>
  );
}

