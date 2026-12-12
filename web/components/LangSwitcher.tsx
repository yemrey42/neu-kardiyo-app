"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { splitPath } from "@/lib/i18n";

// Başlıktaki TR | EN anahtarı: aynı sayfanın diğer diline geçer.
export function LangSwitcher() {
  const { lang, rest } = splitPath(usePathname() ?? "/");
  const to = { tr: rest, en: rest === "/" ? "/en" : `/en${rest}` };
  return (
    <span className="flex items-center gap-1 text-xs font-semibold">
      {(["tr", "en"] as const).map((l, i) => (
        <span key={l} className="flex items-center gap-1">
          {i > 0 && <span className="text-slate-300">|</span>}
          {l === lang ? (
            <span className="text-brand">{l.toUpperCase()}</span>
          ) : (
            <Link href={to[l]} hrefLang={l} className="text-slate-500 hover:text-brand">
              {l.toUpperCase()}
            </Link>
          )}
        </span>
      ))}
    </span>
  );
}
