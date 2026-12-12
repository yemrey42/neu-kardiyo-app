import Link from "@/components/LocalLink";
import type { Lang } from "@/lib/i18n";

// Sol üstteki "NEÜ Kardiyoloji": tıklayınca ana sayfaya gider.
export function LogoLink({ lang = "tr" }: { lang?: Lang }) {
  return (
    <Link href="/" className="flex items-center gap-2 text-lg font-bold text-brand">
      <span aria-hidden>🫀</span> {lang === "en" ? "NEU Cardiology" : "NEÜ Kardiyoloji"}
    </Link>
  );
}
