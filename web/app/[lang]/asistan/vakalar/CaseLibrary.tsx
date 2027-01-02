"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ShareButton } from "@/components/ShareButton";
import type { CaseMedia, ClinicalCase, Letter } from "@/lib/questionTypes";
import { useT } from "@/lib/useLang";
import { isOwnMedia, mediaUrl, useCaseVideo } from "./useCaseVideo";

const SEEN_KEY = "neu-vakalar-v1";

function loadSeen(): Record<string, 1> {
  try {
    return JSON.parse(localStorage.getItem(SEEN_KEY) || "{}");
  } catch {
    return {};
  }
}

export function CaseLibrary({ cases }: { cases: ClinicalCase[] }) {
  const t = useT();
  const [openId, setOpenId] = useState<string | null>(null);
  const [cat, setCat] = useState<string | null>(null);
  const [seen, setSeen] = useState<Record<string, 1>>({});

  useEffect(() => {
    setSeen(loadSeen());
    const fromHash = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      const hit = cases.find((c) => c.id === id || c.followUps?.some((f) => f.id === id));
      setOpenId(hit ? hit.id : null);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [cases]);

  const markSeen = (id: string) =>
    setSeen((s) => {
      const next = { ...s, [id]: 1 as const };
      try {
        localStorage.setItem(SEEN_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });

  const categories = useMemo(() => [...new Set(cases.map((c) => c.category))].sort((a, b) => a.localeCompare(b, "tr")), [cases]);
  const list = cat ? cases.filter((c) => c.category === cat) : cases;
  const open = (id: string | null) => {
    if (id) location.hash = encodeURIComponent(id);
    else history.pushState(null, "", location.pathname);
    setOpenId(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const idx = openId ? list.findIndex((c) => c.id === openId) : -1;
  const current = openId ? cases.find((c) => c.id === openId) : undefined;
  if (current) {
    return (
      <CaseView
        key={current.id}
        c={current}
        onBack={() => open(null)}
        onPrev={idx > 0 ? () => open(list[idx - 1].id) : undefined}
        onNext={idx >= 0 && idx < list.length - 1 ? () => open(list[idx + 1].id) : undefined}
        onReveal={() => markSeen(current.id)}
      />
    );
  }

  return (
    <div className="space-y-5">
      {categories.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {[null, ...categories].map((c) => (
            <button
              key={c ?? "all"}
              type="button"
              onClick={() => setCat(c)}
              className={`rounded-full border px-3 py-1.5 text-sm transition ${
                cat === c ? "border-brand bg-brand text-white" : "border-slate-300 bg-white text-slate-700 hover:border-brand"
              }`}
            >
              {c ?? t("Tümü", "All")}
            </button>
          ))}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => open(c.id)}
            className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left transition hover:-translate-y-0.5 hover:border-brand hover:shadow-md"
          >
            <div className="relative aspect-video bg-slate-900">
              {c.media[0] ? <Thumb m={c.media[0]} /> : <span className="absolute inset-0 grid place-items-center text-sm text-slate-400">{t("Görsel yok", "No image")}</span>}
              {c.media.length > 1 && (
                <span className="absolute right-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white">{c.media.length} {t("görüntü", "images")}</span>
              )}
              {seen[c.id] && <span className="absolute left-2 top-2 rounded-full bg-emerald-600 px-2 py-0.5 text-xs font-medium text-white">{t("Çözüldü", "Solved")}</span>}
            </div>
            <div className="p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-brand">{c.category}</p>
              {c.title && <h2 className="mt-1 font-semibold text-slate-900">{c.title}</h2>}
              <p className={`mt-1 line-clamp-3 text-sm ${c.title ? "text-slate-600" : "text-slate-800"}`}>{c.history || c.question}</p>
              {c.followUps?.length ? (
                <p className="mt-3 inline-block rounded-lg bg-brand px-2.5 py-1 text-xs font-bold text-white">
                  {c.followUps.length + 1} {t("soru", "questions")}
                </p>
              ) : null}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// Kendi vaka görüntülerimiz: sağ tık, sürükleme, seçme ve indirme kapalı.
// Görsellerde "Dr. YEY" sunucuda görüntünün ortasına soluk olarak işlenir; videolarda oynatıcının ortasında durur.
const guard = {
  onContextMenu: (e: React.SyntheticEvent) => e.preventDefault(),
  onDragStart: (e: React.SyntheticEvent) => e.preventDefault(),
  draggable: false,
};
const noSave = "select-none [-webkit-touch-callout:none] [-webkit-user-drag:none]";

function Signature({ small = false }: { small?: boolean }) {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 grid select-none place-items-center">
      <span className={`font-extrabold text-white/15 ${small ? "text-2xl" : "text-5xl sm:text-7xl"}`}>Dr. YEY</span>
    </span>
  );
}

/** Kartta küçük önizleme: video ise sunucudan gelen kapak karesi (video indirilmez), değilse görsel. */
function Thumb({ m }: { m: CaseMedia }) {
  const t = useT();
  const [asVideo, setAsVideo] = useState(m.type === "video");
  const [failed, setFailed] = useState(false);
  const [noCover, setNoCover] = useState(!isOwnMedia(m.src));
  if (failed) return <span className="absolute inset-0 grid place-items-center text-sm text-slate-400">{t("Önizleme yok", "No preview")}</span>;
  return asVideo ? (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {!noCover && <img {...guard} src={mediaUrl(m.src, "kapak")} alt="" loading="lazy" className={`h-full w-full object-cover ${noSave}`} onError={() => setNoCover(true)} />}
      {noCover && <Signature small />}
      <span className="absolute inset-0 grid place-items-center">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-black/55 text-white">▶</span>
      </span>
    </>
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...guard} src={m.src} alt="" loading="lazy" className={`h-full w-full object-cover ${noSave}`} onError={() => (m.type === "auto" ? setAsVideo(true) : setFailed(true))} />
  );
}

function Viewer({ m }: { m: CaseMedia }) {
  const t = useT();
  const [asVideo, setAsVideo] = useState(m.type === "video");
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const [direct, setDirect] = useState(m.direct);
  const [started, setStarted] = useState(false);
  const loaded = useCaseVideo(asVideo && !direct ? m.src : null);
  // Statik kopya varsa video inerken oynar; açılamazsa parça parça indirilen yola düşülür.
  const video = direct ? { url: direct, percent: 100, failed: false } : loaded;
  if (failed || video.failed) return <div className="grid aspect-video place-items-center rounded-xl bg-slate-900 text-sm text-slate-400">{t("Görüntü yüklenemedi.", "The image could not be loaded.")}</div>;
  if (asVideo) {
    // Tarayıcının kendi tam ekranı imzayı gizleyeceği için tam ekran, imzayla birlikte kutunun kendisine uygulanır.
    const full = () => (document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen?.())?.catch?.(() => {});
    return (
      <div ref={box} {...guard} className={`relative overflow-hidden rounded-xl bg-black ${noSave}`}>
        <video
          key={m.src}
          {...guard}
          src={video.url}
          poster={isOwnMedia(m.src) ? mediaUrl(m.src, "kapak") : undefined}
          onPlaying={() => setStarted(true)}
          controls
          controlsList="nodownload nofullscreen noremoteplayback"
          disablePictureInPicture
          disableRemotePlayback
          autoPlay
          muted
          loop
          playsInline
          className="mx-auto max-h-[70vh] min-h-48 w-full [:fullscreen_&]:max-h-screen [:fullscreen_&]:h-full"
          onError={() => (direct ? setDirect(undefined) : setFailed(true))}
        />
        {/* Kapak karesinde imza zaten işlenmiş; üst üste binmesin. */}
        {started && <Signature />}
        {!video.url && (
          <span role="status" className="absolute inset-0 grid place-items-center text-sm text-white/80">
            {t(`Yükleniyor… %${video.percent}`, `Loading… ${video.percent}%`)}
          </span>
        )}
        <button type="button" onClick={full} className="absolute left-3 top-3 rounded-md bg-black/55 px-2 py-1 text-xs text-white hover:bg-black/75" aria-label={t("Tam ekran", "Full screen")}>
          ⛶ {t("Tam ekran", "Full screen")}
        </button>
      </div>
    );
  }
  return (
    <>
      <button type="button" {...guard} onClick={() => setZoom(true)} className={`block w-full overflow-hidden rounded-xl bg-black ${noSave}`} aria-label={t("Büyüt", "Enlarge")}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...guard} src={m.src} alt={t("Vaka görüntüsü", "Case image")} className={`mx-auto max-h-[70vh] w-auto object-contain ${noSave}`} onError={() => (m.type === "auto" ? setAsVideo(true) : setFailed(true))} />
      </button>
      {zoom && (
        <div {...guard} className={`fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 ${noSave}`} onClick={() => setZoom(false)} role="dialog" aria-label={t("Büyük görüntü", "Large image")}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img {...guard} src={m.src} alt={t("Vaka görüntüsü", "Case image")} className={`max-h-full max-w-full object-contain ${noSave}`} />
        </div>
      )}
    </>
  );
}

function CaseView({
  c,
  onBack,
  onPrev,
  onNext,
  onReveal,
}: {
  c: ClinicalCase;
  onBack: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onReveal: () => void;
}) {
  const t = useT();
  // Çok sorulu vakada ekranda tek soru durur; sonrakine ancak ekrandaki soru çözülünce geçilir.
  const steps = [c, ...(c.followUps ?? [])];
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [answered, setAnswered] = useState<Record<string, true>>({});
  const questionRef = useRef<HTMLElement>(null);
  // Sonraki soruların görüntüleri baştan kilitli görünür, kendi sorusuyla birlikte açılır.
  const media = steps.flatMap((s, i) => s.media.map((m) => ({ m, step: i })));
  const mediaFor = (i: number) => {
    const own = media.findIndex((x) => x.step === i);
    return own >= 0 ? own : media.findLastIndex((x) => x.step < i);
  };
  const [active, setActive] = useState(0);
  const [lockedHint, setLockedHint] = useState<number | null>(null);
  const goTo = (i: number) => {
    if (mediaFor(i) !== mediaFor(step)) setActive(Math.max(0, mediaFor(i)));
    setStep(i);
    setReached((n) => Math.max(n, i));
    setLockedHint(null);
    requestAnimationFrame(() => questionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const canNext = step < steps.length - 1 && !!answered[steps[step].id];
  const stepNav = (
    <div className="flex items-center justify-between gap-3">
      <button
        type="button"
        disabled={step === 0}
        onClick={() => goTo(step - 1)}
        className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-brand disabled:opacity-30"
      >
        {t("← Önceki soru", "← Previous question")}
      </button>
      <button
        type="button"
        disabled={!canNext}
        onClick={() => goTo(step + 1)}
        title={!canNext && step < steps.length - 1 ? t("Önce bu soruyu çöz", "Answer this question first") : undefined}
        className="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-30"
      >
        {t("Sonraki soru →", "Next question →")}
      </button>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 text-sm">
        <button type="button" onClick={onBack} className="text-brand">
          {t("← Tüm vakalar", "← All cases")}
        </button>
        <span className="flex gap-2">
          <ShareButton
            title={t("Kliniğimizden Vakalar", "Cases from Our Clinic")}
            heading={t("🫀 NEÜ Kardiyoloji – Kliniğimizden Vakalar", "🫀 NEU Cardiology – Cases from Our Clinic")}
            snippet={c.title || c.question}
            url={() => `${location.origin}${location.pathname}#${encodeURIComponent(c.id)}`}
          />
          <button type="button" disabled={!onPrev} onClick={onPrev} className="rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-30">
            {t("← Önceki", "← Previous")}
          </button>
          <button type="button" disabled={!onNext} onClick={onNext} className="rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-30">
            {t("Sonraki →", "Next →")}
          </button>
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className="space-y-3">
          {media[active] ? <Viewer key={media[active].m.src} m={media[active].m} /> : null}
          {media.length > 1 && (
            <div className="flex gap-2 overflow-x-auto p-1">
              {media.map(({ m, step: at }, i) => {
                const locked = at > reached;
                const opensWith = t(`${at + 1}. soru ile birlikte açılır`, `Opens with question ${at + 1}`);
                return (
                  <button
                    key={m.src}
                    type="button"
                    onClick={() => {
                      setLockedHint(locked ? at : null);
                      if (!locked) setActive(i);
                    }}
                    title={locked ? opensWith : undefined}
                    className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-900 ${i === active ? "ring-2 ring-brand ring-offset-2" : "opacity-70 hover:opacity-100"}`}
                    aria-label={`${t("Görüntü", "Image")} ${i + 1}${locked ? ` (${opensWith})` : ""}`}
                  >
                    <Thumb m={m} />
                    {locked && (
                      <span aria-hidden className="absolute inset-0 grid place-items-center bg-slate-900/70 text-xl">
                        🔒
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
          <p role="status" className="text-sm font-medium text-slate-600">
            {lockedHint !== null && `🔒 ${t(`${lockedHint + 1}. soru ile birlikte açılır`, `Opens with question ${lockedHint + 1}`)}`}
          </p>
        </section>

        <section ref={questionRef} className="scroll-mt-24 space-y-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-brand">{c.category}</p>
            {c.title && <h1 className="mt-1 text-2xl font-bold text-slate-900">{c.title}</h1>}
          </div>
          {c.history && (
            <div className="rounded-xl bg-slate-100 p-4 text-sm leading-relaxed text-slate-700">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{t("Öykü", "History")}</p>
              <p className="whitespace-pre-line">{c.history}</p>
            </div>
          )}
          {steps.length > 1 && stepNav}
          {/* Açılmış sorular bağlı kalır (gizlenir) ki geri dönünce verilen cevap ve açıklama yerinde dursun. */}
          {steps.slice(0, reached + 1).map((q, i) => (
            <div key={q.id} hidden={i !== step}>
              <QuestionCard
                c={q}
                step={steps.length > 1 ? { i: i + 1, n: steps.length } : undefined}
                onReveal={() => {
                  setAnswered((prev) => ({ ...prev, [q.id]: true }));
                  if (i === steps.length - 1) onReveal();
                }}
              />
            </div>
          ))}
          {canNext && stepNav}
        </section>
      </div>
    </div>
  );
}

function QuestionCard({ c, step, onReveal }: { c: ClinicalCase; step?: { i: number; n: number }; onReveal: () => void }) {
  const [pick, setPick] = useState<Letter | null>(null);
  const t = useT();
  const [revealed, setRevealed] = useState(false);
  const reveal = () => {
    setRevealed(true);
    onReveal();
  };
  const mc = c.options && c.correct;
  const choose = (l: Letter) => {
    setPick(l);
    reveal();
  };
  return (
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            {step && (
              <div className="mb-3 inline-flex items-center gap-3 rounded-xl bg-brand px-3 py-1.5 text-sm font-bold text-white shadow-sm">
                <span>
                  {t("Soru", "Question")} {step.i} / {step.n}
                </span>
                <span className="flex gap-1" aria-hidden>
                  {Array.from({ length: step.n }, (_, k) => (
                    <span key={k} className={`h-2 w-2 rounded-full ${k < step.i ? "bg-white" : "bg-white/35"}`} />
                  ))}
                </span>
              </div>
            )}
            <p className="whitespace-pre-line text-lg font-semibold leading-relaxed text-slate-900">{c.question}</p>

            {mc && (
              <div className="mt-4 space-y-2">
                {c.options!.map((o) => {
                  const isCorrect = o.letter === c.correct;
                  const picked = pick === o.letter;
                  const style = !revealed
                    ? "border-slate-200 hover:border-brand"
                    : isCorrect
                      ? "border-emerald-400 bg-emerald-50"
                      : picked
                        ? "border-red-400 bg-red-50"
                        : "border-slate-200 opacity-60";
                  return (
                    <button
                      key={o.letter}
                      type="button"
                      disabled={revealed}
                      onClick={() => choose(o.letter)}
                      className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left text-sm transition ${style}`}
                    >
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-slate-100 text-xs font-bold">{o.letter}</span>
                      <span>{o.text}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {!revealed && !mc && (
              <button type="button" onClick={reveal} className="mt-5 w-full rounded-xl bg-brand px-4 py-3 font-semibold text-white hover:bg-brand-dark">
                {t("Cevabı göster", "Show answer")}
              </button>
            )}

            {/* Uzun açıklamanın altında gözden kaçmasın diye açıklamadan önce durur. */}
            {revealed && mc && pick && <AnswerStats c={c} pick={pick} />}

            {revealed && (
              <div className="mt-5 animate-[qin_.3s_ease-out] space-y-2 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-950">
                {mc && <p className="font-semibold">{pick === c.correct ? t("Doğru!", "Correct!") : t(`Doğru cevap: ${c.correct}`, `Correct answer: ${c.correct}`)}</p>}
                {c.answer && (
                  <p className="whitespace-pre-line">
                    <b>{t("Cevap: ", "Answer: ")}</b>
                    {c.answer}
                  </p>
                )}
                {c.explanation && <p className="whitespace-pre-line leading-relaxed">{c.explanation}</p>}
                {c.source && <p className="text-xs opacity-70">{t("Kaynak", "Source")}: {c.source}</p>}
              </div>
            )}
          </div>
  );
}

const VOTE_KEY = "neu-vaka-oy-v1";

function loadVotes(): Record<string, Letter> {
  try {
    return JSON.parse(localStorage.getItem(VOTE_KEY) || "{}");
  } catch {
    return {};
  }
}

/** Soru çözüldükten sonra açılan anket görünümü: her seçeneği kaç kişinin işaretlediği. Aynı tarayıcı bir soruya bir kez oy verir. */
function AnswerStats({ c, pick }: { c: ClinicalCase; pick: Letter }) {
  const t = useT();
  const [counts, setCounts] = useState<Partial<Record<Letter, number>> | null>(null);

  useEffect(() => {
    let alive = true;
    const votes = loadVotes();
    const first = !votes[c.id];
    const req = first
      ? fetch("/api/vaka-yanit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: c.id, a: pick }) })
      : fetch(`/api/vaka-yanit?id=${encodeURIComponent(c.id)}`);
    req
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: { counts?: Partial<Record<Letter, number>> }) => {
        if (!alive) return;
        const got = { ...(d.counts ?? {}) };
        // Kendi cevabı tablodan henüz okunmadıysa en az bir kez sayılır.
        const own = first ? pick : votes[c.id];
        if (!got[own]) got[own] = 1;
        setCounts(got);
        if (first) {
          try {
            localStorage.setItem(VOTE_KEY, JSON.stringify({ ...votes, [c.id]: pick }));
          } catch {}
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [c.id, pick]);

  if (!counts) return null;
  const total = c.options!.reduce((n, o) => n + (counts[o.letter] ?? 0), 0);
  if (!total) return null;
  return (
    <div className="mt-4 animate-[qin_.3s_ease-out] rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <p className="text-sm font-semibold text-slate-800">{t("Katılımcıların cevapları", "How others answered")}</p>
        <p className="text-xs text-slate-500">{t(`${total} yanıt`, `${total} ${total === 1 ? "answer" : "answers"}`)}</p>
      </div>
      <div className="space-y-2">
        {c.options!.map((o) => {
          const n = counts[o.letter] ?? 0;
          const pct = Math.round((n / total) * 100);
          const correct = o.letter === c.correct;
          const mine = o.letter === pick;
          return (
            <div key={o.letter} className="flex items-center gap-3 text-sm">
              <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-md text-xs font-bold ${correct ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-700"}`}>
                {o.letter}
              </span>
              <div className="relative h-6 flex-1 overflow-hidden rounded-md bg-white ring-1 ring-slate-200">
                <div
                  className={`h-full rounded-md transition-[width] duration-700 ease-out ${correct ? "bg-emerald-400" : mine ? "bg-red-300" : "bg-slate-300"}`}
                  style={{ width: `${pct}%` }}
                />
                {mine && (
                  <span className="absolute inset-y-0 left-2 flex items-center text-[11px] font-semibold text-slate-800">
                    {t("senin cevabın", "your answer")}
                  </span>
                )}
              </div>
              <span className="w-16 shrink-0 text-right tabular-nums text-slate-700">
                <b>{t(`%${pct}`, `${pct}%`)}</b> <span className="text-xs text-slate-400">({n})</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
