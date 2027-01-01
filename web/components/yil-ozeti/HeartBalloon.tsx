"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { animate, motion, useReducedMotion } from "motion/react";
import { localHref, tx } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";
import { CARD_ID, OPEN_EVENT, OPEN_FLAG, SEEN_FLAG, store } from "./events";

type Props = { title: string; subtitle: string; items: { topic: string; text: string }[]; until: string; href: string };

// Telefonda altı daha dolgun kalp: uzun liste taşmasın.
const HEART_TALL = "M50 99C36 95 2 80 2 30 2 11 13 2 28 2c11 0 18 4 22 10C54 6 61 2 72 2c15 0 26 9 26 28 0 50-34 65-48 69Z";
const HEART = "M50 97C36 88 2 66 2 33 2 14 13 3 27 3c10 0 18 5 23 14C55 8 63 3 73 3c14 0 25 11 25 30 0 33-34 55-48 64Z";

export function HeartBalloon({ title, subtitle, items, until, href }: Props) {
  const lang = useLang();
  const router = useRouter();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const closing = useRef(false);
  const balloon = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);

  // Ne zaman açılır: menüden "Literatür"e her tıklamada; siteye girişte oturum başına bir kez (until tarihine kadar).
  useEffect(() => {
    const show = () => {
      returnTo.current = document.activeElement as HTMLElement | null;
      closing.current = false;
      store.set(SEEN_FLAG);
      setOpen(true);
    };
    const active = Date.now() <= new Date(`${until}T23:59:59+03:00`).getTime();
    const asked = !!store.get(OPEN_FLAG);
    store.del(OPEN_FLAG);
    const filtering = new URLSearchParams(location.search).has("konu");
    if (!active) return;
    if (asked || (!store.get(SEEN_FLAG) && !filtering)) show();
    window.addEventListener(OPEN_EVENT, show);
    return () => window.removeEventListener(OPEN_EVENT, show);
  }, [until]);

  // Kapanınca balon küçülerek aylık özet kutusundaki karta uçar.
  const close = useCallback(async () => {
    if (closing.current) return;
    closing.current = true;
    const el = balloon.current;
    const card = document.getElementById(CARD_ID);
    document.documentElement.style.overflow = "";
    if (el && card && !reduce) {
      card.closest(".overflow-y-auto")?.scrollTo({ top: 0 });
      const c = card.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      const max = document.documentElement.scrollHeight - innerHeight;
      const visible = c.top >= 0 && c.bottom <= innerHeight;
      const goal = visible ? scrollY : Math.min(max, Math.max(0, c.top + scrollY - (innerHeight - c.height) / 2));
      if (!visible) scrollTo({ top: goal, behavior: "smooth" });
      const dx = c.left + 40 - (b.left + b.width / 2);
      const dy = c.top + scrollY - goal + c.height / 2 - (b.top + b.height / 2);
      if (backdrop.current) animate(backdrop.current, { opacity: 0 }, { duration: 0.7 });
      await animate(
        el,
        { x: [0, dx * 0.35, dx], y: [0, Math.min(0, dy) - 50, dy], scale: [1, 0.5, 0.06], rotate: [0, dx > 0 ? 10 : -10, 0], opacity: [1, 1, 0.9] },
        { duration: 1.15, times: [0, 0.45, 1], ease: ["easeOut", "easeIn"] },
      );
      animate(card, { scale: [1, 1.05, 1], boxShadow: ["0 0 0 0px rgba(200,30,58,.55)", "0 0 0 14px rgba(200,30,58,0)", "0 1px 2px 0 rgba(0,0,0,.05)"] }, { duration: 0.8 });
    }
    setOpen(false);
    returnTo.current?.focus?.({ preventScroll: true });
  }, [reduce]);

  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    closeBtn.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        // Odak balonun içinde kalsın.
        const f = balloon.current?.querySelectorAll<HTMLElement>("button");
        if (!f?.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      document.documentElement.style.overflow = "";
    };
  }, [open, close]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden">
      <motion.div
        ref={backdrop}
        className="absolute inset-0 bg-slate-900/55 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={close}
      />
      <div ref={balloon} className="relative">
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="yil-ozeti-baslik"
          className="relative h-[39em] w-[24em] text-[length:min(4vw,2.2dvh,18px)] md:h-[46em] md:w-[60em] md:text-[length:min(1.55vw,1.9dvh,17px)]"
          initial={reduce ? { opacity: 0 } : { y: "90vh", scale: 0.35, rotate: -8 }}
          animate={reduce ? { opacity: 1 } : { y: 0, scale: 1, rotate: 0 }}
          transition={reduce ? { duration: 0.2 } : { type: "spring", stiffness: 55, damping: 13 }}
        >
          <div className={reduce ? "h-full w-full" : "kalp-balon h-full w-full"}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full drop-shadow-2xl" aria-hidden>
              <defs>
                <radialGradient id="kalp-dolgu" cx="32%" cy="22%" r="85%">
                  <stop offset="0" stopColor="#ef4560" />
                  <stop offset=".45" stopColor="#cf1f3c" />
                  <stop offset="1" stopColor="#8c1127" />
                </radialGradient>
              </defs>
              <path d={HEART_TALL} fill="url(#kalp-dolgu)" className="md:hidden" />
              <path d={HEART} fill="url(#kalp-dolgu)" className="hidden md:block" />
              <path d="M9 30C9 18 16 10 25 9" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </svg>
            {/* Balonun düğümü ve ipi */}
            <svg viewBox="0 0 40 160" className="absolute left-1/2 top-[96.5%] h-40 w-10 -translate-x-1/2" aria-hidden>
              <path d="M20 0 12 12h16Z" fill="#8c1127" />
              <path d="M20 12c-14 30 14 50 0 80s8 45 0 68" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1.5" />
            </svg>

            <div className="absolute inset-x-0 top-[5.2em] flex flex-col items-center text-center text-white md:top-[7.6em]">
              <h2 id="yil-ozeti-baslik" className="text-[1.6em] font-extrabold leading-tight tracking-tight md:text-[2.3em]">{title}</h2>
              <p className="text-[0.9em] text-rose-100 md:text-[1em]">{subtitle}</p>
              <ol className="mt-[0.6em] grid w-[88%] gap-y-[0.3em] md:mt-[1.2em] md:w-[76%] md:grid-cols-2 md:gap-x-[2em] md:gap-y-[0.8em]">
                {items.map((it) => (
                  <li key={it.topic} className="text-[0.87em] leading-[1.2] md:text-[1.08em] md:leading-snug">
                    <strong className="block font-bold text-amber-200">{it.topic}</strong>
                    {it.text}
                  </li>
                ))}
              </ol>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  router.push(localHref(lang, href));
                }}
                className="mt-[0.9em] rounded-full bg-white px-[1.2em] py-[0.45em] text-[0.95em] font-bold text-brand shadow-lg transition hover:scale-105 md:mt-[1.4em] md:text-[1.05em]"
              >
                {tx(lang, "Ayrıntılı oku", "Read in full")}
              </button>
            </div>

            <button
              ref={closeBtn}
              type="button"
              onClick={close}
              aria-label={tx(lang, "Kapat", "Close")}
              className="absolute right-[3%] top-[1%] flex h-11 w-11 items-center justify-center rounded-full bg-white text-xl font-bold text-brand shadow-lg ring-2 ring-rose-200 transition hover:scale-110 md:right-[5%]"
            >
              ✕
            </button>
          </div>
        </motion.div>
      </div>
    </div>,
    document.body,
  );
}
