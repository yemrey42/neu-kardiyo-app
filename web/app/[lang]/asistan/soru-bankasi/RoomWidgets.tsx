"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { localHref } from "@/lib/i18n";
import { useLang, useT } from "@/lib/useLang";
import type { Leader } from "@/components/StreakLeaders";
import type { BankQuestion } from "@/lib/questionTypes";
import { type Mode, type Filters, defaults, selectPool } from "./round";
import { type Progress } from "./progress";
import { Icon, Mark, Dial, type SymbolName } from "./RoomArt";

export const modeIcon = { practice: "book", streak: "bolt", exam: "timer" } as const;
export const modes: Mode[] = ["streak", "practice", "exam"];
export function useNames() {
  const t = useT();
  return { practice: t("Pratik", "Practice"), streak: t("Seri", "Streak"), exam: t("Sınav", "Exam") };
}
export function IconButton({
  name,
  label,
  onClick,
  pressed,
}: {
  name: SymbolName;
  label: string;
  onClick: () => void;
  pressed?: boolean;
}) {
  return (
    <button
      type="button"
      className={"iconbtn" + (pressed ? " on" : "")}
      title={label}
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
    >
      <Icon name={name} />
    </button>
  );
}
export function RoomHeader({
  mode,
  help,
  sound,
  toggle,
  playing,
}: {
  mode: Mode;
  help: () => void;
  sound: boolean;
  toggle: () => void;
  playing: boolean;
}) {
  const t = useT(),
    lang = useLang();
  const confirmLeave = () => !playing || window.confirm(t("Bu turdan çıkmak istiyor musun?", "Leave this round?"));
  return (
    <header className="mast">
      <div className="wrap topbar">
        <Link
          href={localHref(lang, "/")}
          className="brand"
          onClick={(e) => {
            if (!confirmLeave()) e.preventDefault();
          }}
        >
          <Mark />
          <span>{t("NEÜ Kardiyoloji", "NEU Cardiology")}</span>
        </Link>
        <div className="crumb">
          <span>
            <Link
              href={localHref(lang, "/asistan")}
              onClick={(e) => {
                if (!confirmLeave()) e.preventDefault();
              }}
            >
              {t("Asistan Odası", "Residents’ Room")}
            </Link>
          </span>
          <Icon name="right" size={15} />
          <b>{t("Teorik Soru Bankası", "Theory Question Bank")}</b>
        </div>
        <div className="utility">
          <IconButton name="help" label={t("Nasıl oynanır?", "How to play")} onClick={help} />
          <IconButton
            name={sound ? "sound" : "muted"}
            label={sound ? t("Sesi kapat", "Mute sounds") : t("Sesi aç", "Enable sounds")}
            pressed={sound}
            onClick={toggle}
          />
          <div className="language" role="group" aria-label={t("Dil", "Language")}>
            {(["tr", "en"] as const).map((l) => (
              <button
                key={l}
                aria-label={l === "tr" ? "Türkçe" : "English"}
                aria-pressed={lang === l}
                onClick={() => {
                  if (lang === l || !confirmLeave()) return;
                  const path = localHref(l, "/asistan/soru-bankasi");
                  const params = new URLSearchParams(location.search);
                  location.assign(
                    path +
                      (params.has("soru")
                        ? "?soru=" + encodeURIComponent(params.get("soru") || "")
                        : mode === "streak"
                          ? "?seri=1"
                          : mode === "exam"
                            ? "?mod=sinav"
                            : ""),
                  );
                }}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
export function Modal({
  title,
  close,
  wide = false,
  children,
}: {
  title: string;
  close: () => void;
  wide?: boolean;
  children: ReactNode;
}) {
  const t = useT(),
    ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      className={wide ? "room-atlas" : ""}
      ref={ref}
      aria-labelledby="room-dialog"
      onCancel={close}
      onClick={(e) => {
        if (e.target !== ref.current) return;
        const box = ref.current!.getBoundingClientRect();
        if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
          close();
      }}
    >
      <div className="modalhead">
        <h2 id="room-dialog">{title}</h2>
        <IconButton name="close" label={t("Kapat", "Close")} onClick={close} />
      </div>
      {children}
    </dialog>
  );
}
export function Help({ playing }: { playing: boolean }) {
  const t = useT(),
    names = useNames();
  const desc = {
    streak: t(
      "Tüm konulardan karışık sorular gelir. Her soru için 30 saniyen var. Süre dolarsa soru atlanır. İlk yanlışta seri biter.",
      "Questions are shuffled across all topics. You have 30 seconds per question. A timeout skips the question. The first wrong answer ends your streak.",
    ),
    practice: t(
      "Konu seçerek veya kalp atlasıyla çalış. Açıklamayı yanıtının hemen ardından görebilirsin.",
      "Practise by topic or use the heart atlas. Explanations appear after each answer.",
    ),
    exam: t(
      "Toplam süre soru başına bir dakikadır. Soruları işaretle, geri dön ve sınav sonunda yanıtlarını incele.",
      "You get one minute per question in a shared time limit. Flag questions, revisit them and review answers at the end.",
    ),
  };
  return (
    <>
      <div className="helptext">
        {modes.map((m) => (
          <div key={m}>
            <Icon name={modeIcon[m]} size={22} />
            <section>
              <h3>{names[m]}</h3>
              <p>{desc[m]}</p>
            </section>
          </div>
        ))}
      </div>
      <p className="muted">
        {t(
          "A–E veya 1–5 tuşlarıyla yanıt ver. Enter ile ilerle.",
          "Use A–E or 1–5 to answer. Press Enter to continue.",
        )}
      </p>
      <p className="note">
        {playing
          ? t("Bu pencere açıkken süre işlemeye devam eder.", "The clock continues while this window is open.")
          : t(
              "Kişisel ilerlemen bu tarayıcıda saklanır. Rumuzla tamamladığın seriler sıralamaya gönderilir.",
              "Progress stays in this browser. Streaks completed with a nickname are submitted to the leaderboard.",
            )}
      </p>
    </>
  );
}
const medals = [
  ["#ffe898", "#ffb63d", "#6e3900"],
  ["#f3f8ff", "#9faecd", "#35405a"],
  ["#ffca91", "#dd7b47", "#642e15"],
];
export function Board({ leaders, me }: { leaders: Leader[] | null; me: string }) {
  const t = useT(),
    lang = useLang();
  if (leaders === null)
    return <p className="muted room-empty">{t("Sıralama yükleniyor…", "Loading rankings…")}</p>;
  if (!leaders.length)
    return <p className="muted room-empty">{t("Henüz gösterilecek seri yok.", "No streaks to show yet.")}</p>;
  return (
    <ol className="board">
      {leaders.slice(0, 3).map(({ name, streak }, i) => {
        const [a, b, c] = medals[i],
          mine = me.toLocaleLowerCase("tr") === name.toLocaleLowerCase("tr");
        const initials = name
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((s) => Array.from(s)[0])
          .join("")
          .toLocaleUpperCase(lang);
        return (
          <li key={i}>
            <span
              className="medal top"
              style={{ "--med": `linear-gradient(130deg,${a},${b})`, "--medtext": c } as CSSProperties}
            >
              <i>{i + 1}</i>
            </span>
            <span className="name">
              <span
                className="avatar"
                style={{ "--av": ["#c5a4ff", "#7adcf8", "#ffa4c6"][i] } as CSSProperties}
                aria-hidden="true"
              >
                {initials}
              </span>
              <bdi className="nick">{name}</bdi>
              {mine && <small className="you">{t("Sen", "You")}</small>}
            </span>
            <span className="score">
              <Icon name="flame" size={18} />
              <b className="rankscore">{streak}</b>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
export function Performance({ questions, progress }: { questions: BankQuestion[]; progress: Progress }) {
  const t = useT(),
    en = useLang() === "en",
    solved = questions.filter((q) => progress.q[q.id]),
    correct = solved.filter((q) => progress.q[q.id].last === 1).length;
  return (
    <div className="metrics">
      <Dial
        n={solved.length ? Math.round((100 * correct) / solved.length) : 0}
        label={t("Başarı", "Accuracy")}
        en={en}
      />
      <div className="readings">
        <div className="metric">
          <Icon name="layers" />
          <b>
            {solved.length}
            <small>/{questions.length}</small>
          </b>
          <span>{t("Çözülen", "Answered")}</span>
        </div>
        <div className="metric">
          <Icon name="correct" />
          <b>{correct}</b>
          <span>{t("Doğru", "Correct")}</span>
        </div>
        <div className="metric">
          <Icon name="flame" />
          <b>{progress.bestStreak}</b>
          <span>{t("En iyi seri", "Best streak")}</span>
        </div>
      </div>
    </div>
  );
}
type FilterProps = {
  mode: Mode;
  initial: Filters;
  questions: BankQuestion[];
  categories: Map<string, number>;
  progress: Progress;
  apply: (f: Filters) => void;
};
function searchKey(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ı", "i").trim();
}

export function FilterPanel({ mode, initial, questions, categories, progress, apply }: FilterProps) {
  const t = useT(),
    [f, set] = useState(initial),
    [query, setQuery] = useState("");
  const term = searchKey(query);
  const visible = Array.from(categories).filter(([topic]) => searchKey(topic).includes(term));
  const pool = selectPool(questions, mode, f, progress);
  const exam = mode === "exam",
    n = exam ? Math.min(pool.length, f.count) : pool.length;
  const wrong = questions.filter((q) => progress.q[q.id]?.last === 0).length;
  const toggle = (s: string) => {
    const topics = f.topics.includes(s) ? f.topics.filter((a) => a !== s) : [...f.topics, s];
    set({ ...f, topics: topics.length === categories.size ? [] : topics });
  };
  return (
    <>
      <div className="filters">
        <h3 className="topic-title">
          {t("Konu", "Topic")}
          {f.topics.length > 0 && (
            <span>
              {t(
                f.topics.length + " konu seçili",
                f.topics.length + (f.topics.length === 1 ? " topic" : " topics") + " selected",
              )}
            </span>
          )}
        </h3>
        {categories.size > 8 && (
          <input
            className="topic-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.currentTarget.value)}
            aria-label={t("Konu ara", "Search topics")}
            placeholder={t("Konu ara…", "Search topics…")}
            autoComplete="off"
          />
        )}
        <div className="chips topic-list" key={term}>
          {!term && (
            <button
              className="chip"
              aria-pressed={f.topics.length === 0}
              onClick={() => set({ ...f, topics: [] })}
            >
              {t("Tümü", "All")}
              <span>{questions.length}</span>
            </button>
          )}
          {term && !visible.length && (
            <p role="status" className="muted">
              {t("Eşleşen konu yok.", "No matching topics.")}
            </p>
          )}
          {visible.map(([s, k]) => (
            <button key={s} className="chip" aria-pressed={f.topics.includes(s)} onClick={() => toggle(s)}>
              {s}
              <span>{k}</span>
            </button>
          ))}
        </div>
        {exam && (
          <>
            <h3>{t("Soru sayısı", "Questions")}</h3>
            <div className="chips">
              {[10, 20, 40, Infinity].map((k) => (
                <button
                  className="chip"
                  key={k}
                  aria-pressed={f.count === k}
                  onClick={() => set({ ...f, count: k })}
                >
                  {k === Infinity ? t("Tümü", "All") : k}
                </button>
              ))}
            </div>
          </>
        )}
        <button
          className="wrong-switch"
          role="switch"
          aria-checked={f.mistakes}
          onClick={() => set({ ...f, mistakes: !f.mistakes })}
        >
          <i />
          {t("Yalnızca yanlışlarım", "Only my mistakes")} ({wrong})
        </button>
      </div>
      <p className="note">
        {n
          ? t(`${n} soru seçildi.`, `${n} question${n === 1 ? "" : "s"} selected.`) +
            (exam ? t(` Sınav süresi ${n} dk.`, ` Exam time ${n} min.`) : "")
          : t("Bu seçimle soru yok. Filtreleri değiştir.", "No questions match. Change the filters.")}
      </p>
      <div className="dialogactions">
        <button
          className="secondary"
          onClick={() => {
            set(defaults);
            setQuery("");
          }}
        >
          {t("Sıfırla", "Reset")}
        </button>
        <button className="primary" onClick={() => apply(f)} disabled={!n}>
          {t("Uygula", "Apply")}
        </button>
      </div>
    </>
  );
}
export function TopicStats({
  questions,
  categories,
  progress,
  retry,
  reset,
}: {
  questions: BankQuestion[];
  categories: Map<string, number>;
  progress: Progress;
  retry: (qs: BankQuestion[]) => void;
  reset: () => void;
}) {
  const t = useT(),
    wrong = questions.filter((q) => progress.q[q.id]?.last === 0);
  return (
    <>
      <p className="muted">
        {t(
          "Her soru için son yanıtın sayılır. Çubuklar tüm sorulara göre dağılımını gösterir.",
          "Your latest answer to each question counts. Bars show all questions by topic.",
        )}
      </p>
      <div className="topicstats topic-scroll">
        {Array.from(categories, ([s, n]) => {
          const answered = questions.filter((q) => q.category === s && progress.q[q.id]),
            good = answered.filter((q) => progress.q[q.id].last === 1).length;
          return (
            <div key={s}>
              <p>
                {s}
                <b>
                  {good} / {n}
                </b>
              </p>
              <div className="thinbar">
                <i style={{ width: (100 * good) / n + "%" }} />
                <i className="miss" style={{ width: (100 * (answered.length - good)) / n + "%" }} />
              </div>
            </div>
          );
        })}
      </div>
      <div className="legend">
        <span>{t("Doğru", "Correct")}</span>
        <span>{t("Yanlış", "Incorrect")}</span>
        <span>{t("Boş", "Unanswered")}</span>
      </div>
      <div className="dialogactions">
        <button className="secondary" onClick={reset}>
          {t("Sıfırla", "Reset")}
        </button>
        <button className="primary" disabled={!wrong.length} onClick={() => retry(wrong)}>
          {t("Yanlışlarımı çöz", "Retry mistakes")} ({wrong.length})
        </button>
      </div>
    </>
  );
}
