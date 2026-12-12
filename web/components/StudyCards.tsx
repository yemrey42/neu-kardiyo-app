"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { StudyArt } from "@/components/StudyArt";
import type { Study } from "@/lib/content";

// Kompakt çalışma kartları: yalnızca alan + başlık görünür.
// Masaüstünde imleç gelince, dokunmatik ekranda kart ekranın ortasına kaydırılınca
// görsel ve özet açılır.
export function StudyCards({ studies }: { studies: Study[] }) {
  const [focused, setFocused] = useState<string | null>(null);
  const refs = useRef<Record<string, HTMLAnchorElement | null>>({});

  useEffect(() => {
    if (!window.matchMedia("(hover: none)").matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setFocused((e.target as HTMLElement).dataset.slug ?? null);
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    Object.values(refs.current).forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="grid items-start gap-3 md:grid-cols-2">
      {studies.map((s) => {
        const passive = s.status === "pasif";
        const open = focused === s.slug;
        return (
          <Link
            key={s.slug}
            href={`/calismalar/${s.slug}`}
            data-slug={s.slug}
            ref={(el) => {
              refs.current[s.slug] = el;
            }}
            className={`group overflow-hidden rounded-xl border transition-shadow ${
              passive
                ? "border-slate-200 bg-slate-50 opacity-70 hover:opacity-100"
                : "border-sky-200 bg-gradient-to-br from-white to-sky-100/80 hover:border-sky-300 hover:shadow-md"
            } ${open ? "shadow-md" : ""}`}
          >
            <div
              className={`grid transition-[grid-template-rows] duration-300 ease-out group-hover:grid-rows-[1fr] ${
                open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <div className="border-b border-sky-100">
                  <StudyArt slug={s.slug} muted={passive} />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium uppercase tracking-wide text-brand">{s.area}</p>
                <h2 className="font-semibold leading-snug">{s.title}</h2>
              </div>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                  passive ? "bg-slate-200 text-slate-600" : "bg-emerald-100 text-emerald-700"
                }`}
              >
                {s.status}
              </span>
            </div>
            <div
              className={`grid transition-[grid-template-rows] duration-300 ease-out group-hover:grid-rows-[1fr] ${
                open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <p className="px-4 pb-4 text-sm text-slate-600">
                  {s.summary}
                  {s.ethicsApprovalNo ? <span className="mt-1 block text-xs text-slate-500">Etik kurul: {s.ethicsApprovalNo}</span> : null}
                </p>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
