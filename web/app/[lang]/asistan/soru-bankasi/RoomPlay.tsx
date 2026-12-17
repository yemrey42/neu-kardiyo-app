"use client";
import { memo, useMemo, useEffect, useState, useRef, useEffectEvent } from "react";
import { ShareButton } from "@/components/ShareButton";
import type { Leader } from "@/components/StreakLeaders";
import { useLang, useT } from "@/lib/useLang";
import type { BankQuestion, Letter } from "@/lib/questionTypes";
import { Media } from "./QuestionBank";
import { Icon, Dial } from "./RoomArt";
import { modeIcon, useNames, Board } from "./RoomWidgets";
import { type Round, STREAK_MS, EXAM_MS, formatTime, results, pastLast } from "./round";

const pad = (i: number) => String(i).padStart(2, "0");
function Explanation({ q }: { q: BankQuestion }) {
  const t = useT();
  return (
    <>
      {q.explanation && <p>{q.explanation}</p>}
      {q.source && (
        <small>
          {t("Kaynak", "Source")} ·{" "}
          {/^https?:\/\/\S+$/i.test(q.source) ? (
            <a href={q.source} target="_blank" rel="noopener noreferrer">
              {q.source}
            </a>
          ) : (
            q.source
          )}
        </small>
      )}
    </>
  );
}
type Props = {
  r: Round;
  best: number;
  answer: (letter: Letter) => void;
  move: (i: number) => void;
  flag: () => void;
  next: () => void;
  end: () => void;
  expire: () => void;
  tick: () => void;
};
// Keep the full question grid stable while only the countdown changes.
const ExamMap = memo(function ExamMap({ r, move }: Pick<Props, "r" | "move">) {
  const t = useT();
  return (
    <div className="panel map">
      <h2>{t("Soru haritası", "Question map")}</h2>
      <div>
        {r.qs.map((q, j) => {
          const flagged = r.flags.has(j);
          const state = j === r.index ? "current" : r.answers[j] ? "chosen" : "";
          return (
            <button
              key={q.id}
              onClick={() => move(j)}
              aria-current={r.index === j ? "step" : undefined}
              aria-label={t("Soru ", "Question ") + (j + 1) + (flagged ? t(" işaretli", " flagged") : "")}
              className={state + (flagged ? " starred" : "")}
            >
              {j + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
});
export function RoomPlay({ r, best, answer, move, flag, next, end, expire, tick }: Props) {
  const t = useT(),
    names = useNames(),
    { qs, mode, index: i, answers, deadline, flags } = r,
    q = qs[i],
    a = answers[i];
  const exam = mode === "exam",
    streak = mode === "streak",
    show = !exam && !!a,
    ok = a === q.correct;
  const { correct } = useMemo(() => results(r), [r]),
    answered = useMemo(() => answers.filter(Boolean).length, [answers]),
    n = qs.length;
  const [now, setNow] = useState(Date.now);
  const remaining = deadline ? Math.max(0, deadline - now) : 0;
  const full = exam ? n * EXAM_MS : STREAK_MS;
  const left = Math.min(1, remaining / full),
    feedback = useRef<HTMLElement>(null);
  const timer = useEffectEvent(() => {
    if (!deadline) return;
    const time = Date.now(),
      ms = deadline - time;
    if (ms <= 0) {
      expire();
      return;
    }
    if (ms < 3000 && Math.ceil(ms / 1000) < Math.ceil((deadline - now) / 1000)) tick();
    setNow(time);
  });
  useEffect(() => {
    if (!deadline) return;
    timer();
    const id = window.setInterval(() => timer(), 250);
    const visible = () => {
      if (!document.hidden) timer();
    };
    document.addEventListener("visibilitychange", visible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [deadline]);
  const keys = useEffectEvent((e: KeyboardEvent) => {
    if (
      e.repeat ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      e.defaultPrevented ||
      document.querySelector(".neu-room dialog[open]")
    )
      return;
    if (e.target instanceof HTMLElement && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    const k = e.key.toUpperCase();
    if (/^[A-E1-5]$/.test(k)) {
      e.preventDefault();
      answer((Number(k) ? "ABCDE"[Number(k) - 1] : k) as Letter);
    } else if (k === "ENTER" && !(e.target instanceof Element && e.target.closest("button,a,summary"))) {
      e.preventDefault();
      next();
    } else if (exam && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      e.preventDefault();
      move(i + (e.key === "ArrowRight" ? 1 : -1));
    }
  });
  useEffect(() => {
    const listen = (e: KeyboardEvent) => keys(e);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);
  useEffect(() => {
    if (show && feedback.current && feedback.current.getBoundingClientRect().bottom > window.innerHeight - 12)
      feedback.current.scrollIntoView({
        block: "nearest",
        behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth",
      });
  }, [i, show]);
  const state = (j: number) =>
    j === i
      ? "current"
      : answers[j]
        ? exam
          ? "chosen"
          : answers[j] === qs[j].correct
            ? "correct"
            : "incorrect"
        : r.expired.has(j)
          ? "missed"
          : "";
  const advance = (
    <button className="primary" onClick={next}>
      {pastLast(r)
        ? exam
          ? t("Sınavı bitir", "Finish exam")
          : t("Sonucu gör", "See results")
        : t("Sonraki soru", "Next question")}
    </button>
  );
  const first = Math.max(0, Math.min(i - 14, n - 30));
  const pct = deadline ? 100 * left : 100;
  return (
    <section className="playzone">
      <div className="ph">
        <div className="modepill">
          <Icon name={modeIcon[mode]} size={18} />
          {names[mode]}
        </div>
        <div className="sequence" aria-live="polite">
          {t("Soru", "Question")} {pad(i + 1)} <small>/ {pad(n)}</small>
        </div>
        <div className="progressrow" aria-hidden="true">
          {qs.slice(first, first + 30).map((item, j) => (
            <i key={item.id} className={state(first + j)} />
          ))}
        </div>
        {deadline ? (
          <div className="timeleft">
            <Icon name="clock" size={19} />
            <b className={remaining <= 10000 ? "urgent" : ""} role="timer">
              {formatTime(Math.ceil(Math.min(remaining, full) / 1000))}
            </b>
          </div>
        ) : (
          <div className="goodCount">
            <Icon name={streak ? "flame" : "correct"} size={18} />
            {correct}
          </div>
        )}
        <button className="end" onClick={end}>
          {t("Bitir", "Finish")}
        </button>
      </div>
      <div className="field">
        <article className="panel question" key={q.id}>
          <div className="thinbar timing" aria-hidden="true">
            <i style={{ width: pct + "%" }} />
          </div>
          <div className="qtitle">
            <span className="category">{q.category}</span>
            {exam ? (
              <button className={"flag " + (flags.has(i) ? "set" : "")} aria-pressed={flags.has(i)} onClick={flag}>
                <Icon name="flag" size={17} />
                {flags.has(i) ? t("İşaretlendi", "Flagged") : t("Sonra bak", "Review later")}
              </button>
            ) : streak ? (
              <span className="mobileBest">
                <Icon name="flame" size={17} />
                {correct} · {t("Rekor", "Best")} {best}
              </span>
            ) : (
              <span className="share-slot">
                <ShareButton
                  title={t("Teorik Soru Bankası", "Theory Question Bank")}
                  heading={t("NEÜ Kardiyoloji – Teorik Soru Bankası", "NEU Cardiology – Theory Question Bank")}
                  snippet={q.text}
                  url={() => location.origin + location.pathname + "?soru=" + encodeURIComponent(q.id)}
                />
              </span>
            )}
          </div>
          {streak && r.expired.has(i - 1) && !show && (
            <p role="status" className="timeout">
              {t(
                "Önceki sorunun süresi doldu. Serin devam ediyor.",
                "Time ran out on the last question. Your streak continues.",
              )}
            </p>
          )}
          {q.media && <Media media={q.media} />}
          <h1>{q.text}</h1>
          <div className="answers" role="group" aria-label={t("Seçenekler", "Options")}>
            {q.options.map((o) => {
              const picked = a === o.letter,
                right = o.letter === q.correct;
              const color = show ? (right ? "correct" : picked ? "incorrect" : "dim") : picked ? "chosen" : "";
              return (
                <button
                  key={o.letter}
                  className={"answer " + color}
                  disabled={show}
                  aria-pressed={picked}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    answer(o.letter);
                  }}
                >
                  <span className="letter">{o.letter}</span>
                  <span>{o.text}</span>
                  {show && (right || picked) ? (
                    <Icon name={right ? "correct" : "close"} size={21} />
                  ) : exam && picked ? (
                    <Icon name="check" />
                  ) : null}
                </button>
              );
            })}
          </div>
          {show && (
            <section ref={feedback} className={"feedback " + (ok ? "correct" : "incorrect")}>
              <div className="answerhead" role="status">
                <Icon name={ok ? "correct" : "info"} />
                <h2>
                  {!ok
                    ? t("Doğru yanıt ", "Correct answer ") + q.correct
                    : streak && correct > r.previousBest
                      ? t("Yeni rekor! " + correct + " doğru", "New best! " + correct + " in a row")
                      : streak && correct > 1
                        ? t("Üst üste " + correct + " doğru!", correct + " in a row!")
                        : t("Doğru yanıt!", "Correct!")}
                </h2>
              </div>
              <Explanation q={q} />
              <div className="feedbackfoot">{advance}</div>
            </section>
          )}
          {exam && (
            <div className="examnav">
              <button className="secondary" onClick={() => move(i - 1)} disabled={i === 0}>
                {t("Önceki", "Previous")}
              </button>
              {advance}
            </div>
          )}
        </article>
        <aside className="side">
          <div className="panel console">
            <div className="miniorgan">
              <div className="organ" />
            </div>
            <div className="liveScore">
              {streak && (
                <span className="playername">
                  <Icon name="user" size={16} /> <bdi>{r.player || t("Misafir", "Guest")}</bdi>
                </span>
              )}
              <span>
                {streak
                  ? t("Doğru serisi", "Current streak")
                  : exam
                    ? t("Yanıtlanan", "Answered")
                    : t("Doğru yanıt", "Correct")}
              </span>
              <strong>{exam ? answered + " / " + n : correct}</strong>
            </div>
            <div className="consolebottom">
              <Icon name={streak ? "flame" : exam ? "flag" : "book"} size={19} />
              {streak
                ? t("En iyi seri", "Best streak")
                : exam
                  ? t("İşaretli", "Flagged")
                  : t("Çözülen", "Answered")}{" "}
              <b>{streak ? best : exam ? flags.size : answered + " / " + n}</b>
            </div>
          </div>
          {exam && <ExamMap r={r} move={move} />}
          <div className="keys">
            <div>
              <Icon name="key" />
              {t("Klavye kısayolları", "Keyboard shortcuts")}
            </div>
            <p>
              {t("Yanıtla", "Answer")}
              <kbd>A – E</kbd>
            </p>
            <p>
              {t("İlerle", "Continue")}
              <kbd>Enter</kbd>
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}

export type SaveState = "none" | "pending" | "saved" | "failed";
export function Summary({
  r,
  again,
  home,
  retry,
  leaders,
  status,
}: {
  r: Round;
  again: () => void;
  home: () => void;
  retry: (qs: BankQuestion[]) => void;
  leaders: Leader[] | null;
  status: SaveState;
}) {
  const t = useT(),
    en = useLang() === "en",
    names = useNames();
  const { seen, correct, wrong, blank, rate } = results(r),
    { qs, mode, answers } = r;
  const [onlyWrong, setWrong] = useState(false);
  const list = onlyWrong ? wrong : seen,
    streak = mode === "streak",
    exam = mode === "exam",
    perfect = correct === qs.length;
  const title =
    streak && correct > r.previousBest
      ? t("Yeni rekor!", "New record!")
      : perfect
        ? t("Kusursuz tur!", "Perfect round!")
        : streak
          ? t("Seri sona erdi.", "Streak over.")
          : exam
            ? t("Sınav tamamlandı.", "Exam complete.")
            : t("Pratik tamamlandı.", "Practice complete.");
  const cats = new Map<string, { n: number; right: number }>();
  seen.forEach((i) => {
    const q = qs[i],
      row = cats.get(q.category) ?? { n: 0, right: 0 };
    row.n++;
    if (q.correct === answers[i]) row.right++;
    cats.set(q.category, row);
  });
  return (
    <div className="results">
      <section className="panel summary">
        <div className="introResult">
          <div className="modepill">
            <Icon name={modeIcon[mode]} size={18} />
            {names[mode]}
          </div>
          <h1>{title}</h1>
          <p>
            {r.timeUp ? t("Süre doldu. ", "Time is up. ") : ""}
            {perfect
              ? t("Tüm soruları doğru yanıtladın.", "You answered every question correctly.")
              : streak
                ? t(`Bu turda ${correct} doğru yanıt verdin.`, `You got ${correct} right this round.`)
                : t(
                    `${qs.length} sorudan ${seen.length - blank} tanesini yanıtladın.`,
                    `You answered ${seen.length - blank} out of ${qs.length} questions.`,
                  )}{" "}
            · {formatTime(Math.floor(((r.ended ?? r.started) - r.started) / 1000))}
          </p>
          <div className="summaryline">
            <span>
              <Icon name="correct" size={19} />
              {correct} {t("doğru", "correct")}
            </span>
            <span>
              <Icon name="close" size={19} />
              {wrong.length} {t("yanlış", "incorrect")}
            </span>
            <span>
              <Icon name="clock" size={17} />
              {blank} {t("boş", "skipped")}
            </span>
          </div>
        </div>
        <Dial n={rate} label={t("Başarı", "Accuracy")} en={en} />
      </section>
      <div className="resultacts">
        <button className="primary" onClick={again}>
          <Icon name="reset" size={19} />
          {t("Tekrar dene", "Try again")}
        </button>
        {wrong.length > 0 && (
          <button className="secondary" onClick={() => retry(wrong.map((i) => qs[i]))}>
            {t("Yanlışları çöz", "Retry mistakes")} ({wrong.length})
          </button>
        )}
        <button className="secondary" onClick={home}>
          {t("Soru odasına dön", "Back to room")}
        </button>
      </div>
      {streak && (
        <section className="panel leaders result-board">
          <div className="heading">
            <h2>
              <Icon name="trophy" />
              {t("Seri liderleri", "Streak leaders")}
            </h2>
          </div>
          {status !== "none" && (
            <p role="status" className="note">
              {status === "pending"
                ? t("Seri kaydediliyor…", "Saving streak…")
                : status === "saved"
                  ? t("Serin kaydedildi.", "Your streak was saved.")
                  : t(
                      "Serin sıralamaya kaydedilemedi. Kişisel ilerlemen etkilenmedi.",
                      "Your streak could not be submitted. Personal progress is unaffected.",
                    )}
            </p>
          )}
          <Board leaders={leaders} me={r.player} />
        </section>
      )}
      {cats.size > 0 && (
        <details className="panel reviewitem">
          <summary>
            {t("Konu bazında sonuçlar", "Results by topic")}
            <Icon name="down" size={17} />
          </summary>
          <div className="topicstats">
            {Array.from(cats, ([k, v]) => (
              <div key={k}>
                <p>
                  {k}
                  <b>
                    {v.right} / {v.n}
                  </b>
                </p>
                <div className="thinbar">
                  <i style={{ width: (100 * v.right) / v.n + "%" }} />
                </div>
              </div>
            ))}
          </div>
        </details>
      )}
      {seen.length > 0 && (
        <article className="review">
          <div className="heading">
            <h2>{t("Yanıtları incele", "Review answers")}</h2>
            {wrong.length > 0 && (
              <button className="sub" onClick={() => setWrong(!onlyWrong)}>
                {onlyWrong ? t("Tümünü göster", "Show all") : t("Yalnızca yanlışlar", "Mistakes only")}
              </button>
            )}
          </div>
          {list.map((i) => {
            const q = qs[i],
              a = answers[i],
              right = a === q.correct;
            const opt = (k: Letter) => k + " — " + (q.options.find((o) => o.letter === k)?.text ?? "");
            return (
              <details key={q.id} className="panel reviewitem">
                <summary>
                  <span className={"labelnum " + (right ? "green" : a ? "red" : "")}>{pad(i + 1)}</span>
                  <span>{q.text}</span>
                  <Icon name="down" size={17} />
                </summary>
                <div className="explain">
                  {q.media && <Media media={q.media} />}
                  {!right && (
                    <p className="red">
                      {a ? t("Yanıtın · ", "Your answer · ") + opt(a) : t("Boş bırakıldı", "Unanswered")}
                    </p>
                  )}
                  <p className="green">
                    {t("Doğru yanıt · ", "Correct answer · ")}
                    {opt(q.correct)}
                  </p>
                  <Explanation q={q} />
                </div>
              </details>
            );
          })}
        </article>
      )}
    </div>
  );
}
