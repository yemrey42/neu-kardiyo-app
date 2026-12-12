import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { lang as rootLang } from "next/root-params";
import "../globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Analytics } from "@vercel/analytics/next";
import { LANGS, asLang } from "@/lib/i18n";

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const en = asLang(await rootLang()) === "en";
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://neu-cardio.com.tr"),
    title: en
      ? { default: "NEU Cardiology Clinic", template: "%s | NEU Cardiology" }
      : { default: "NEÜ Kardiyoloji Kliniği", template: "%s | NEÜ Kardiyoloji" },
    description: en
      ? "NEU Cardiology Clinic: clinic news, current literature, education, question bank and clinical studies."
      : "NEÜ Kardiyoloji Kliniği: klinik haberleri, güncel literatür, eğitim, soru bankası ve klinik çalışmalar.",
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const raw = await rootLang();
  if (raw !== "tr" && raw !== "en") notFound();
  return (
    <html lang={raw}>
      <body className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">{children}</main>
        <SiteFooter />
        <Analytics />
      </body>
    </html>
  );
}
