// Site dili: Türkçe varsayılan (önek yok), İngilizce /en altında.
export type Lang = "tr" | "en";
export const LANGS: Lang[] = ["tr", "en"];

export function asLang(v: string | undefined | null): Lang {
  return v === "en" ? "en" : "tr";
}

// Dahili yolu dile göre önekler: ("en", "/literatur") -> "/en/literatur".
export function localHref(lang: Lang, path: string): string {
  if (lang !== "en" || !path.startsWith("/") || path.startsWith("//")) return path;
  if (path === "/en" || path.startsWith("/en/") || path.startsWith("/en?") || path.startsWith("/en#")) return path;
  // public/ altındaki dosyalar ve API önek almaz.
  if (/^\/(api|_next|moduller|simulasyon|egitim-arsivi|galeri|ekip|kongre-kareleri)(\/|$)/.test(path)) return path;
  if (/\.[a-z0-9]{2,5}($|[?#])/i.test(path.split("?")[0])) return path;
  return path === "/" ? "/en" : `/en${path}`;
}

// Tarayıcıdaki yoldan dili bulur ve öneki atar.
export function splitPath(pathname: string): { lang: Lang; rest: string } {
  if (pathname === "/en" || pathname.startsWith("/en/")) return { lang: "en", rest: pathname.slice(3) || "/" };
  // Önceden üretilen Türkçe sayfalarda yol içerideki hâliyle (/tr/...) gelir (bkz. proxy.ts).
  if (pathname === "/tr" || pathname.startsWith("/tr/")) return { lang: "tr", rest: pathname.slice(3) || "/" };
  return { lang: "tr", rest: pathname };
}

// İki dilli kısa metin seçici.
export function tx(lang: Lang, tr: string, en: string): string {
  return lang === "en" ? en : tr;
}

// Alanın İngilizcesi varsa onu, yoksa Türkçesini döndürür.
export function pick<T>(lang: Lang, tr: T, en: T | undefined | null): T {
  return lang === "en" && en != null && en !== "" ? en : tr;
}

export const dateLocale = (lang: Lang) => (lang === "en" ? "en-GB" : "tr-TR");
