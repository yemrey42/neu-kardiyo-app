"use client";
import { usePathname } from "next/navigation";
import Link from "@/components/LocalLink";
import { splitPath } from "@/lib/i18n";
import { OPEN_EVENT, OPEN_FLAG, store } from "./events";

// Menüdeki "Literatür": tıklanınca yıl özeti kalp balonu açılır (emre, 2027-01-01).
export function LiteratureNavLink({ className, children }: { className?: string; children: React.ReactNode }) {
  const { rest } = splitPath(usePathname() ?? "/");
  return (
    <Link
      href="/literatur"
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (rest === "/literatur") window.dispatchEvent(new Event(OPEN_EVENT));
        else store.set(OPEN_FLAG);
      }}
    >
      {children}
    </Link>
  );
}
