import Link from "next/link";
import { LogoLink } from "./LogoLink";

const nav = [
  { href: "/literatur", label: "Literatür" },
  { href: "/egitim", label: "Eğitim" },
  { href: "/eko-odasi", label: "Ekokardiyografi Odası" },
  { href: "/asistan", label: "Asistan Odası" },
  { href: "/calismalar", label: "Klinik Çalışmalar" },
  { href: "/haberler", label: "Haberler" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <LogoLink />
        <nav className="flex flex-wrap items-center gap-4 text-sm font-medium">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="inline-block transition duration-200 hover:scale-110 hover:text-brand">
              {n.label}
            </Link>
          ))}
          <Link href="/giris" className="rounded bg-brand px-3 py-1 text-white hover:bg-brand-dark">
            Giriş
          </Link>
        </nav>
      </div>
    </header>
  );
}
