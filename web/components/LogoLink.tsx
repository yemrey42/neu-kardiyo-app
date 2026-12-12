import Link from "next/link";

// Sol üstteki "NEÜ Kardiyoloji": tıklayınca ana sayfaya gider.
export function LogoLink() {
  return (
    <Link href="/" className="flex items-center gap-2 text-lg font-bold text-brand">
      <span aria-hidden>🫀</span> NEÜ Kardiyoloji
    </Link>
  );
}
