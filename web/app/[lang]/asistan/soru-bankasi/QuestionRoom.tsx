"use client";

import "@/app/[lang]/neu-fonts.css";
import "./neu-quiz.css";
import { useEffect, useRef } from "react";
import type { BankQuestion } from "@/lib/questionTypes";
import { clearProgress, loadProgress, recordAnswer, saveProgress } from "./progress";
import { mountQuestionRoom, type RoomQuestion } from "./questionRoom";

const NAME_KEY = "neu-seri-isim";
type Leader = { name: string; streak: number };

const toRoom = (q: BankQuestion): RoomQuestion => {
  const options: string[] = [];
  for (const o of q.options) options["ABCDE".indexOf(o.letter)] = o.text;
  return {
    id: q.id,
    kind: q.kind,
    category: q.category,
    text: q.text,
    options,
    correct: q.correct,
    explanation: q.explanation,
    source: q.source ?? "",
    regions: q.regions,
    media: q.media,
  };
};

// Koyu, sayfa genişliğinde soru odası. Uygulama tasarım dosyasındaki gibi düz DOM ile çalışır (questionRoom.ts);
// React yalnızca kabı kurar, verileri ve kaydetme işlevlerini verir.
export function QuestionRoom({ questions, lang, home }: { questions: BankQuestion[]; lang: "tr" | "en"; home: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    root.replaceChildren(...skeleton());
    const bank = questions.map(toRoom);
    let progress = loadProgress();
    const store = (fn: (p: typeof progress) => typeof progress) => {
      progress = fn(progress);
      saveProgress(progress);
    };
    let name = "";
    try {
      name = window.localStorage.getItem(NAME_KEY) ?? "";
    } catch {}
    const params = new URLSearchParams(window.location.search);
    const shared = params.get("soru");
    const start = shared ? bank.find((q) => q.id === shared) ?? null : params.get("seri") === "1" ? "streak" : null;
    if (window.location.search) window.history.replaceState(null, "", window.location.pathname);

    const room = mountQuestionRoom(root, bank, {
      lang,
      home,
      name,
      start,
      trNote: "Questions are in Turkish unless an English version has been added.",
      history: () => Object.fromEntries(Object.entries(progress.q).map(([id, s]) => [id, s.last])),
      best: () => progress.bestStreak,
      record: (id, ok) => store((p) => recordAnswer(p, id, ok)),
      saveBest: (n) => store((p) => ({ ...p, bestStreak: Math.max(p.bestStreak, n) })),
      saveName: (n) => {
        try {
          window.localStorage.setItem(NAME_KEY, n);
        } catch {}
      },
      reset: () => {
        progress = clearProgress();
      },
      submit: (player, answers) =>
        fetch("/api/seri?n=10", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: player, answers }) })
          .then((r) => (r.ok ? r.json() : null))
          .then((d: { top?: Leader[] } | null) => d?.top ?? null)
          .catch(() => null),
      share: (q) => {
        const url = `${location.origin}${location.pathname}?soru=${encodeURIComponent(q.id)}`;
        const title = lang === "en" ? "NEU Cardiology – Theory Question Bank" : "NEÜ Kardiyoloji – Teorik Soru Bankası";
        if (navigator.share) navigator.share({ title, text: q.text.slice(0, 140), url }).catch(() => {});
        else navigator.clipboard?.writeText(url).catch(() => {});
      },
      scrollTop: () => root.scrollIntoView({ block: "start" }),
    });
    fetch("/api/seri?n=10")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { top?: Leader[] } | null) => d?.top && room.setBoard(d.top))
      .catch(() => {});
    return () => {
      room.destroy();
      root.replaceChildren();
    };
  }, [questions, lang, home]);

  return (
    <div ref={ref} className="neu-quiz relative left-1/2 -my-10 w-screen -translate-x-1/2" data-lang={lang} />
  );
}

// Tasarım dosyasındaki iskelet (üst çubuk, içerik, alt bilgi, pencere, ekran okuyucu bildirimi).
function skeleton(): Node[] {
  const t = document.createElement("template");
  t.innerHTML =
    '<div class="backdrop" aria-hidden="true"></div><header class="mast"><div class="wrap topbar" id="topbar"></div></header><div class="wrap qmain" id="main"></div><footer class="wrap" id="footer"></footer><dialog id="modal" aria-labelledby="modalTitle"></dialog><div class="sr" role="status" id="notice" aria-live="polite"></div>';
  return Array.from(t.content.childNodes);
}
