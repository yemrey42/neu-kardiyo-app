"use client";
import { usePathname } from "next/navigation";
import { splitPath, type Lang } from "./i18n";

// İstemci bileşenlerinde geçerli dil (adres çubuğundaki /en önekinden).
export function useLang(): Lang {
  return splitPath(usePathname() ?? "/").lang;
}

// İstemci bileşenlerinde kısa iki dilli metin: const t = useT(); t("Başla", "Start")
export function useT() {
  const en = useLang() === "en";
  return (tr: string, en_: string) => (en ? en_ : tr);
}
