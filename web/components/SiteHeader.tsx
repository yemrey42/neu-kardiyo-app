import Link from "@/components/LocalLink";
import { LogoLink } from "./LogoLink";
import { LangSwitcher } from "./LangSwitcher";
import { getLang } from "@/lib/lang";

const nav = [
  { href: "/literatur", tr: "Literatür", en: "Literature" },
  { href: "/kateter-odasi", tr: "Kateter Odası", en: "Cath Lab" },
  { href: "/eko-odasi", tr: "Ekokardiyografi Odası", en: "Echocardiography Room" },
  { href: "/asistan", tr: "Asistan Odası", en: "Residents' Room" },
  { href: "/calismalar", tr: "Klinik Çalışmalar", en: "Clinical Studies" },
  { href: "/haberler", tr: "Haberler", en: "News" },
];

export async function SiteHeader() {
  const lang = await getLang();
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <LogoLink lang={lang} />
        <nav className="flex flex-wrap items-center gap-4 text-sm font-medium">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="inline-block transition duration-200 hover:scale-110 hover:text-brand">
              {n[lang]}
            </Link>
          ))}
          <Link href="/giris" className="rounded bg-brand px-3 py-1 text-white hover:bg-brand-dark">
            {lang === "en" ? "Sign in" : "Giriş"}
          </Link>
          <LangSwitcher />
        </nav>
      </div>
    </header>
  );
}
