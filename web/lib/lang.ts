import "server-only";
import { lang as rootLang } from "next/root-params";
import { asLang, type Lang } from "./i18n";

// Sunucu bileşenlerinde geçerli dil.
export async function getLang(): Promise<Lang> {
  return asLang(await rootLang());
}
