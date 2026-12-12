"use client";
import { usePathname } from "next/navigation";
import { splitPath, type Lang } from "./i18n";

// İstemci bileşenlerinde geçerli dil (adres çubuğundaki /en önekinden).
export function useLang(): Lang {
  return splitPath(usePathname() ?? "/").lang;
}
