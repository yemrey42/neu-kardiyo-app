import Link from "@/components/LocalLink";
import { LogoLink } from "./LogoLink";
import { LiteratureNavLink } from "./yil-ozeti/LiteratureNavLink";
import { LangSwitcher } from "./LangSwitcher";
import { getLang } from "@/lib/lang";

// tone: oda menü öğeleri, odaların içindeki renkler (kateter kırmızı, eko turkuaz)
const nav: { href: string; tr: string; en: string; tone?: string }[] = [
  { href: "/literatur", tr: "Literatür", en: "Literature" },
  { href: "/kateter-odasi", tr: "Kateter Odası", en: "Cath Lab", tone: "bg-gradient-to-r from-[#ff8a5c] to-[#ff3d6e] bg-clip-text font-semibold text-transparent" },
  { href: "/eko-odasi", tr: "Eko Odası", en: "Echo Room", tone: "bg-gradient-to-r from-[#19c9b9] to-[#3a9cf2] bg-clip-text font-semibold text-transparent" },
  { href: "/ekg", tr: "EKG Odası", en: "ECG Room", tone: "bg-gradient-to-r from-[#12a150] to-[#0c8f8a] bg-clip-text font-semibold text-transparent" },
  { href: "/asistan", tr: "Asistan Odası", en: "Residents' Room" },
  { href: "/calismalar", tr: "Çalışma Alanı", en: "Workspace" },
  { href: "/haberler", tr: "Haberler", en: "News" },
];

export async function SiteHeader() {
  const lang = await getLang();
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <LogoLink lang={lang} />
        <nav className="flex flex-wrap items-center gap-4 text-sm font-medium">
          {nav.map((n) => {
            const cls = `inline-block transition duration-200 hover:scale-110 ${n.tone ?? "hover:text-brand"}`;
            return n.href === "/literatur" ? (
              <LiteratureNavLink key={n.href} className={cls}>{n[lang]}</LiteratureNavLink>
            ) : (
              <Link key={n.href} href={n.href} className={cls}>{n[lang]}</Link>
            );
          })}
          <Link href="/giris" className="rounded bg-brand px-3 py-1 text-white hover:bg-brand-dark">
            {lang === "en" ? "Sign in" : "Giriş"}
          </Link>
          <LangSwitcher />
        </nav>
      </div>
    </header>
  );
}
