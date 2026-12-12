import Link from "@/components/LocalLink";
import { getLang } from "@/lib/lang";

export async function SiteFooter() {
  const en = (await getLang()) === "en";
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-4 py-6 text-sm text-slate-500">
        <p>
          {en
            ? `© ${new Date().getFullYear()} NEU Cardiology Clinic. All rights reserved.`
            : `© ${new Date().getFullYear()} NEÜ Kardiyoloji Kliniği. Tüm hakları saklıdır.`}
        </p>
        <div className="flex gap-4">
          {/* KVKK metni yalnızca Türkçe. */}
          <a href="/kvkk" hrefLang="tr" className="hover:text-brand">
            {en ? "Privacy Notice (KVKK, in Turkish)" : "KVKK Aydınlatma Metni"}
          </a>
        </div>
        <p className="w-full text-xs">
          {en
            ? "Content on this site is intended for the education of healthcare professionals and is not a substitute for medical advice."
            : "Bu sitedeki içerikler sağlık profesyonellerine yönelik eğitim amaçlıdır; tıbbi tavsiye yerine geçmez."}
        </p>
      </div>
    </footer>
  );
}
