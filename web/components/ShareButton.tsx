"use client";

import { useState } from "react";
import { localHref, tx } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";

/** Bir soruyu/vakayı kendi linkiyle paylaşır (cevap paylaşılmaz). Telefonda sistemin paylaşım menüsü açılır
 *  (WhatsApp vb.); masaüstünde "WhatsApp'ta paylaş" ve "Linki kopyala" seçenekleri çıkar. */
export function ShareButton({
  title,
  heading,
  snippet,
  url: urlProp,
  ask,
}: {
  title: string;
  heading: string;
  snippet: string;
  /** Tam adres döndüren fonksiyon ya da sitenin içinden bir yol ("/literatur/..."); sunucu bileşenleri yol verir. */
  url: string | (() => string);
  ask?: string;
}) {
  const lang = useLang();
  ask ??= tx(lang, "Sen ne düşünüyorsun?", "What do you think?");
  const url = () =>
    typeof urlProp === "function" ? urlProp() : urlProp.startsWith("/") ? location.origin + localHref(lang, urlProp) : urlProp;
  const [menu, setMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const text = () => {
    const q = snippet.replace(/\s+/g, " ").trim();
    return `${heading}\n${q.length > 140 ? q.slice(0, 137) + "…" : q}${ask ? `\n${ask}` : ""}`;
  };
  const share = async () => {
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, text: text(), url: url() });
      } catch {}
      return;
    }
    setMenu((m) => !m);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };
  return (
    <span className="relative inline-block">
      <button type="button" onClick={share} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm hover:border-brand hover:text-brand">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
        </svg>
        {tx(lang, "Paylaş", "Share")}
      </button>
      {menu && (
        <span className="absolute right-0 z-20 mt-2 flex w-52 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-left text-sm shadow-lg">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`${text()}\n${url()}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMenu(false)}
            className="px-4 py-2.5 hover:bg-emerald-50"
          >
            💬 {tx(lang, "WhatsApp'ta paylaş", "Share on WhatsApp")}
          </a>
          <button type="button" onClick={copy} className="px-4 py-2.5 text-left hover:bg-slate-50">
            {copied ? tx(lang, "✓ Link kopyalandı", "✓ Link copied") : tx(lang, "🔗 Linki kopyala", "🔗 Copy link")}
          </button>
        </span>
      )}
    </span>
  );
}
