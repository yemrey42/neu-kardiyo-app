"use client";
import Link from "next/link";
import { useEffect, useState, useRef, useMemo } from "react";
import { localHref } from "@/lib/i18n";
import { useLang, useT } from "@/lib/useLang";
import type { BankQuestion, Letter } from "@/lib/questionTypes";
import type { Leader } from "@/components/StreakLeaders";
import { HeartAtlas } from "./QuestionBank";
import { Icon, Heart } from "./RoomArt";
import {
  Board,
  FilterPanel,
  Help,
  Modal,
  Performance,
  RoomHeader,
  TopicStats,
  modeIcon,
  modes,
  useNames,
} from "./RoomWidgets";
import { RoomPlay, Summary, type SaveState } from "./RoomPlay";
import { loadProgress, saveProgress, clearProgress, recordAnswer, type Progress } from "./progress";
import {
  defaults,
  selectPool,
  createRound,
  pastLast,
  results,
  jump,
  submitAnswer,
  boardAnswers,
  type Round,
  type Mode,
  type Filters,
} from "./round";

type Popup = "help" | "stats" | "leaders" | "filters" | "atlas" | "reset" | "end" | null;
const NAME_KEY = "neu-seri-isim";
const sounds = {
  on: [699, 932],
  ok: [554, 830],
  no: [277, 220],
  start: [415, 622, 830],
  win: [554, 698, 830, 1108],
  tick: [350],
};

function useSounds() {
  const context = useRef<AudioContext | null>(null);
  const [sound, setSound] = useState(false);
  useEffect(
    () => () => {
      void context.current?.close();
      context.current = null;
    },
    [],
  );
  function chime(kind: keyof typeof sounds) {
    if (!sound && kind !== "on") return;
    try {
      const ctx = (context.current ??= new AudioContext());
      if (ctx.state === "suspended") void ctx.resume();
      sounds[kind].forEach((hz, i) => {
        const at = ctx.currentTime + i * 0.09,
          g = ctx.createGain(),
          o = ctx.createOscillator();
        o.type = "sine";
        o.frequency.value = hz;
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(0.07, at + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0001, at + 0.28);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(at);
        o.stop(at + 0.3);
      });
    } catch {
      /* Audio is optional. */
    }
  }
  return {
    sound,
    chime,
    toggle() {
      if (!sound) chime("on");
      setSound(!sound);
    },
  };
}
export function TheoryRoom({
  questions,
  sample,
  notes,
}: {
  questions: BankQuestion[];
  sample: boolean;
  notes: string[];
}) {
  const t = useT(),
    names = useNames(),
    lang = useLang();
  const [mode, setMode] = useState<Mode>("streak"),
    [popup, open] = useState<Popup>(null);
  const [nickname, setNickname] = useState(""),
    [savedName, setSavedName] = useState("");
  const [practiceFilters, setPractice] = useState<Filters>(defaults),
    [examFilters, setExam] = useState<Filters>(defaults);
  const [progress, setProgress] = useState<Progress>({ q: {}, sessions: 0, bestStreak: 0 });
  const progressRef = useRef(progress);
  const [leaders, setLeaders] = useState<Leader[] | null>(null),
    [status, setStatus] = useState<SaveState>("none");
  const [round, setRound] = useState<Round | null>(null),
    active = useRef<Round | null>(null);
  const init = useRef(false),
    boardVersion = useRef(0);
  const { sound, chime, toggle } = useSounds();
  const categories = useMemo(() => {
    const map = new Map<string, number>();
    for (const q of questions) map.set(q.category, (map.get(q.category) ?? 0) + 1);
    return new Map(Array.from(map).sort(([a], [b]) => a.localeCompare(b, lang)));
  }, [questions, lang]);
  const exam = mode === "exam",
    practice = mode === "practice",
    streak = mode === "streak";
  const f = exam ? examFilters : practiceFilters;
  const pool = useMemo(() => selectPool(questions, mode, f, progress), [questions, mode, f, progress]);
  const n = exam ? Math.min(f.count, pool.length) : pool.length;
  const playing = round !== null && !round.ended;
  function update(p: Progress, persist = true) {
    progressRef.current = p;
    setProgress(p);
    if (persist && !sample) saveProgress(p);
  }
  function commit(r: Round | null) {
    active.current = r;
    setRound(r);
  }
  function top() {
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function start(m: Mode, list: BankQuestion[], count: number, player = "") {
    // Only the theory bank can start a streak. Filtered and shared sessions are unranked.
    const source = m === "streak" ? questions : list;
    if (!source.length || (!count && m !== "streak")) return;
    const p = progressRef.current;
    const fresh = createRound(m, source, count, player, p.bestStreak);
    if (window.location.search) history.replaceState(null, "", window.location.pathname);
    setStatus("none");
    open(null);
    commit(fresh);
    update({ ...p, sessions: p.sessions + 1 });
    top();
    chime("start");
  }
  function retry(qs: BankQuestion[]) {
    start("practice", qs, qs.length);
  }
  function launch() {
    const player = nickname
      .replace(/[\u0000-\u001f\u007f]/g, "")
      .trim()
      .replace(/^[=+@-]+/, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 24);
    if (streak) {
      setNickname(player);
      setSavedName(player);
      if (!sample)
        try {
          if (player) localStorage.setItem(NAME_KEY, player);
          else localStorage.removeItem(NAME_KEY);
        } catch {}
    }
    start(mode, pool, n, player);
  }
  useEffect(() => {
    if (init.current) return;
    init.current = true;
    if (!sample) {
      update(loadProgress(), false);
      try {
        const player = localStorage.getItem(NAME_KEY) ?? "";
        setNickname(player);
        setSavedName(player);
      } catch {}
    }
    const params = new URLSearchParams(location.search);
    const shared = questions.find((q) => q.id === params.get("soru"));
    setMode(params.get("seri") === "1" ? "streak" : params.get("mod") === "sinav" ? "exam" : "practice");
    if (shared) retry([shared]);
  }, [questions, sample]);
  useEffect(() => {
    const abort = new AbortController(),
      version = boardVersion.current;
    fetch("/api/seri", { cache: "no-store", signal: abort.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!abort.signal.aborted && version === boardVersion.current) setLeaders(data?.top ?? []);
      })
      .catch(() => {
        if (!abort.signal.aborted && version === boardVersion.current) setLeaders([]);
      });
    return () => abort.abort();
  }, []);
  async function submitScore(r: Round) {
    const version = ++boardVersion.current;
    setStatus("pending");
    try {
      const response = await fetch("/api/seri", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: r.player, answers: boardAnswers(r) }),
      });
      if (!response.ok) throw new Error("streak");
      const result = await response.json();
      if (version === boardVersion.current) setLeaders(result.top ?? []);
      if (active.current === r) setStatus(result.saved ? "saved" : "failed");
    } catch {
      if (version === boardVersion.current) setLeaders((prev) => prev ?? []);
      if (active.current === r) setStatus("failed");
    }
  }
  function finish(r: Round, timeUp = false) {
    if (!active.current || active.current.ended) return;
    const done = { ...r, ended: Date.now(), deadline: null, timeUp };
    commit(done);
    open(null);
    if (r.mode === "exam") {
      const p = progressRef.current;
      update(
        r.qs.reduce((acc, q, i) => (r.answers[i] ? recordAnswer(acc, q.id, r.answers[i] === q.correct) : acc), p),
      );
    }
    const score = results(done).correct;
    if (done.mode === "streak" && !sample && done.player && score > 0) void submitScore(done);
    if (score) chime("win");
    top();
  }
  // Keep timeout, keyboard and pointer actions on the same round even between React renders.
  function expire() {
    const r = active.current;
    if (!r || r.ended || !r.deadline || Date.now() < r.deadline) return;
    if (r.mode === "exam") return finish(r, true);
    const skipped = { ...r, expired: new Set(r.expired).add(r.index) };
    if (pastLast(skipped)) return finish(skipped, true);
    commit(jump(skipped, r.index + 1));
    open(null);
    top();
  }
  function answer(letter: Letter) {
    const r = active.current;
    if (!r || r.ended || r !== round) return;
    if (r.deadline && Date.now() >= r.deadline) return expire();
    const updated = submitAnswer(r, letter);
    if (updated === r) return;
    commit(updated);
    if (r.mode === "exam") return;
    const q = r.qs[r.index],
      good = letter === q.correct;
    const p = recordAnswer(progressRef.current, q.id, good);
    if (r.mode === "streak" && good) p.bestStreak = Math.max(p.bestStreak, results(updated).correct);
    update(p);
    chime(good ? "ok" : "no");
  }
  function move(i: number) {
    const r = active.current;
    if (!r || r.ended || i < 0 || i >= r.qs.length) return;
    if (r.deadline && Date.now() >= r.deadline) return expire();
    commit(jump(r, i));
    top();
  }
  function next() {
    const r = active.current;
    if (!r || r.ended || (r.mode !== "exam" && !r.answers[r.index])) return;
    if (pastLast(r)) return r.mode === "exam" ? open("end") : finish(r);
    move(r.index + 1);
  }
  function flag() {
    const r = active.current;
    if (!r || r.ended || r.mode !== "exam") return;
    const flags = new Set(r.flags);
    if (flags.has(r.index)) flags.delete(r.index);
    else flags.add(r.index);
    commit({ ...r, flags });
  }
  function close() {
    open(null);
  }
  const title = exam
    ? [t("Süreyle", "Beat"), t("yarış.", "the clock.")]
    : practice
      ? [t("Kalbi", "Explore"), t("keşfet.", "the heart.")]
      : [t("Ritmi", "Find"), t("yakala.", "your rhythm.")];
  const subtitle = exam
    ? t("Soruları işaretle, sonuçlarını sınav sonunda gör.", "Flag questions and review your answers at the end.")
    : practice
      ? t(
          "Bir kalp yapısı seç ya da karışık sorularla çalış.",
          "Choose a cardiac structure or practise with a mixed set.",
        )
      : t("Kaç soruyu üst üste doğru yanıtlayabilirsin?", "How many correct answers can you get in a row?");
  const filterLabel =
    [
      f.topics.length === 1
        ? f.topics[0]
        : f.topics.length
          ? t(f.topics.length + " konu", f.topics.length + " topics")
          : "",
      f.mistakes ? t("Yanlışlarım", "Mistakes") : "",
    ]
      .filter(Boolean)
      .join(" · ") || t("Tüm konular", "All topics");
  const alias = t("İsim veya rumuz", "Name or nickname");
  const boardTitle = t("Seri liderleri", "Streak leaders");
  const home = (
    <>
      <section className="hero">
        <Heart />
        <div className="intro">
          <Link href={localHref(lang, "/asistan")} className="mobileCrumb">
            {t("Asistan Odası", "Residents’ Room")} · {t("Teorik Soru Bankası", "Theory Question Bank")}
          </Link>
          <nav className="switches" aria-label={t("Çalışma modu", "Study mode")}>
            {modes.map((m) => (
              <button key={m} onClick={() => setMode(m)} aria-pressed={m === mode}>
                <Icon name={modeIcon[m]} />
                {names[m]}
              </button>
            ))}
          </nav>
          <div className="copy">
            <h1 className="display">
              {title[0]} <span className="tint">{title[1]}</span>
            </h1>
            <p className="subline">{subtitle}</p>
          </div>
          <div className="optionsline">
            <span>
              <Icon name="clock" size={18} />
              {exam
                ? t(n + " dk", n + " min")
                : practice
                  ? t("Süresiz", "Untimed")
                  : t("30 sn / soru", "30 s per question")}
            </span>
            <i />
            <span>
              <Icon name={exam ? "layers" : practice ? "correct" : "heartbreak"} size={19} />
              {exam
                ? t(n + " soru", n + (n === 1 ? " question" : " questions"))
                : practice
                  ? t("Anında açıklama", "Instant feedback")
                  : t("İlk yanlışta biter", "First miss ends it")}
            </span>
            <i />
            {streak ? (
              <span>
                <Icon name="layers" size={18} />
                {t("Karışık", "Mixed")}
              </span>
            ) : (
              <button
                className={"filterbutton " + (f.topics.length || f.mistakes ? "filtered" : "")}
                onClick={() => open("filters")}
                title={filterLabel}
                aria-label={t("Soru filtreleri", "Question filters") + " · " + filterLabel}
              >
                <Icon name="sliders" size={18} />
                <span className="filtertext">{filterLabel}</span>
                <Icon name="down" size={15} />
              </button>
            )}
          </div>
          <form
            className={"launch " + (streak ? "" : "noname")}
            onSubmit={(e) => {
              e.preventDefault();
              launch();
            }}
          >
            {streak ? (
              <label className="identity">
                <Icon name="user" size={21} />
                <input
                  value={nickname}
                  onChange={(e) => setNickname(e.currentTarget.value)}
                  maxLength={24}
                  placeholder={alias}
                  aria-label={alias}
                  aria-describedby={sample ? undefined : "name-info"}
                  autoComplete="off"
                  spellCheck={false}
                />
              </label>
            ) : practice ? (
              <button type="button" disabled={!pool.length} className="secondary" onClick={() => open("atlas")}>
                <Icon name="heart" />
                {t("Kalp atlası", "Heart atlas")}
                <Icon name="down" size={16} />
              </button>
            ) : (
              <button type="button" className="secondary" onClick={() => open("filters")}>
                <Icon name="sliders" size={19} />
                {t("Sınav ayarları", "Exam settings")}
              </button>
            )}
            <button className="primary" disabled={!n} type="submit">
              <Icon name="play" size={21} />
              {exam
                ? t("Sınavı başlat", "Start exam")
                : practice
                  ? t("Pratiğe başla", "Start practising")
                  : t("Seriye başla", "Start streak")}
            </button>
          </form>
          {streak && !sample && (
            <p id="name-info" className="name-info">
              {t(
                "Rumuzun sıralamada görünebilir. Misafir olarak oynamak için boş bırak.",
                "Your nickname may appear on the leaderboard. Leave blank to play as a guest.",
              )}
            </p>
          )}
          {!n && (
            <p className="warn">
              {questions.length
                ? t("Bu seçimle soru kalmadı. Filtreleri değiştir.", "No questions match. Change the filters.")
                : t("Henüz bu bölümde soru yok.", "No questions in this section yet.")}
            </p>
          )}
        </div>
      </section>
      <section className="bottom">
        <article className="panel stats">
          <div className="heading">
            <h2>
              <Icon name="pulse" size={24} />
              {t("Performansım", "My progress")}
            </h2>
            <button className="sub" onClick={() => open("stats")}>
              {t("Ayrıntılar", "Details")}
              <Icon name="right" />
            </button>
          </div>
          <Performance questions={questions} progress={progress} />
        </article>
        <article className="panel leaders">
          <div className="heading">
            <h2>
              <Icon name="trophy" size={24} />
              {boardTitle}
            </h2>
            <button className="sub" onClick={() => open("leaders")}>
              {t("Sıralama", "Rankings")}
              <Icon name="right" />
            </button>
          </div>
          <Board leaders={leaders} me={savedName} />
        </article>
      </section>
      <div className="room-note">
        <Icon name="info" size={16} />
        <span>
          {t(
            `${questions.length} soru · ${categories.size} konu`,
            `${questions.length} questions · ${categories.size} topics`,
          )}{" "}
          ·{" "}
          {sample
            ? t("Örnek sorular", "Sample questions")
            : t("Kişisel ilerlemen bu tarayıcıda saklanır.", "Personal progress is saved in this browser.")}
        </span>
      </div>
      {notes.length > 0 && (
        <details className="sheet-notes">
          <summary>
            {t("Tablo notları", "Sheet notes")} ({notes.length})
          </summary>
          <ul>
            {notes.map((note, i) => (
              <li key={i}>{note}</li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
  return (
    <div className="neu-room">
      <div className="backdrop" aria-hidden="true" />
      <RoomHeader mode={mode} help={() => open("help")} sound={sound} toggle={toggle} playing={playing} />
      <div className="room-main wrap">
        {sample && (
          <p className="note" role="status">
            {t(
              "Soru tablosuna ulaşılamadı. Örnek sorularla çalışabilirsin. Sonuçlar kaydedilmez.",
              "Question bank unavailable. Showing samples. Results will not be saved.",
            )}
          </p>
        )}
        {!round ? (
          home
        ) : round.ended ? (
          <Summary
            r={round}
            status={status}
            leaders={leaders}
            retry={retry}
            home={() => {
              commit(null);
              top();
            }}
            again={() => start(round.mode, round.qs, round.qs.length, round.player)}
          />
        ) : (
          <RoomPlay
            r={round}
            best={progress.bestStreak}
            answer={answer}
            expire={expire}
            move={move}
            flag={flag}
            next={next}
            tick={() => chime("tick")}
            end={() => open("end")}
          />
        )}
      </div>
      {popup === "help" && (
        <Modal title={t("Nasıl oynanır?", "How to play")} close={close}>
          <Help playing={playing} />
        </Modal>
      )}
      {popup === "filters" && !streak && (
        <Modal
          title={exam ? t("Sınav ayarları", "Exam settings") : t("Soru filtreleri", "Question filters")}
          close={close}
        >
          <FilterPanel
            mode={mode}
            initial={f}
            questions={questions}
            categories={categories}
            progress={progress}
            apply={(filters) => {
              if (exam) setExam(filters);
              else setPractice(filters);
              close();
            }}
          />
        </Modal>
      )}
      {popup === "atlas" && practice && (
        <Modal title={t("Kalp atlası", "Heart atlas")} close={close} wide>
          <HeartAtlas
            questions={pool}
            onAnswer={(id, ok) => {
              if (pool.some((q) => q.id === id)) update(recordAnswer(progressRef.current, id, ok));
            }}
          />
        </Modal>
      )}
      {popup === "leaders" && (
        <Modal title={boardTitle} close={close}>
          <p className="muted">
            {t(
              "En uzun doğru serisine sahip ilk üç oyuncu gösterilir. Eşitlikte bu skora önce ulaşan öne geçer.",
              "The top three players are ranked by their longest streak. Ties go to the earlier score.",
            )}
          </p>
          <Board leaders={leaders} me={savedName} />
          <p className="note">
            {t("Bu tarayıcıdaki en iyi serin", "Your best streak in this browser")} · {progress.bestStreak}
          </p>
        </Modal>
      )}
      {popup === "stats" && (
        <Modal title={t("Konu bazında performans", "Progress by topic")} close={close}>
          <TopicStats
            questions={questions}
            categories={categories}
            progress={progress}
            retry={retry}
            reset={() => open("reset")}
          />
        </Modal>
      )}
      {popup === "reset" && (
        <Modal title={t("İlerlemeyi sıfırla?", "Reset progress?")} close={close}>
          <p className="muted">
            {t(
              "Bu tarayıcıdaki soru bankası ilerlemen ve kişisel rekorun silinir. Sıralama değişmez.",
              "This clears question bank progress and your personal best in this browser. The leaderboard stays unchanged.",
            )}
          </p>
          <div className="dialogactions">
            <button className="secondary" onClick={close}>
              {t("Vazgeç", "Cancel")}
            </button>
            <button
              className="primary"
              onClick={() => {
                update(sample ? { q: {}, sessions: 0, bestStreak: 0 } : clearProgress(), false);
                setPractice(defaults);
                setExam(defaults);
                close();
              }}
            >
              {t("Sıfırla", "Reset")}
            </button>
          </div>
        </Modal>
      )}
      {popup === "end" && round && (
        <Modal title={t("Oturumu bitir?", "End session?")} close={close}>
          <p className="muted">
            {round.mode === "exam"
              ? t(
                  `${round.answers.filter((a) => !a).length} soru boş. Bitirdiğinde cevap anahtarı açılır.`,
                  `Unanswered questions: ${round.answers.filter((a) => !a).length}. Finishing reveals the answers.`,
                )
              : t(
                  "Şimdiye kadarki yanıtlarını sonuç ekranında görebilirsin.",
                  "You can review your answers so far in the results.",
                )}
          </p>
          <div className="dialogactions">
            <button className="secondary" onClick={close}>
              {t("Vazgeç", "Cancel")}
            </button>
            <button className="primary" onClick={() => finish(round)}>
              {t("Bitir", "Finish")}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
