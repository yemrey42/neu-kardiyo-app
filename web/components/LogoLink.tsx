"use client";

import Link from "next/link";
import { burstConfetti } from "./Confetti";

// Sol üstteki "NEÜ Kardiyoloji": tıklayınca ana sayfaya gider ve konfeti patlar.
export function LogoLink() {
  return (
    <Link href="/" onClick={() => burstConfetti()} className="flex items-center gap-2 text-lg font-bold text-brand">
      <span aria-hidden>🫀</span> NEÜ Kardiyoloji
    </Link>
  );
}
