import { dateLocale, type Lang } from "./i18n";

export function formatDate(iso: string, lang: Lang = "tr") {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(dateLocale(lang), { day: "numeric", month: "long", year: "numeric" });
}
