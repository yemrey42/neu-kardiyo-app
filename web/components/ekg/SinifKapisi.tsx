import Link from "@/components/LocalLink";
import { SinifForm } from "@/app/[lang]/ekg/gercek/SinifForm";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";

/** Stajyer şifresi isteyen "Gerçek EKG'ler" sayfasının girişi ("Örnek EKG'ler" şifreyi kendi ekranında sorar). */
export async function SinifKapisi({ title, text }: { title: string; text: string }) {
  const lang = await getLang();
  return (
    <>
      <Link href="/ekg" className="mb-3 inline-block text-sm text-brand">{tx(lang, "← EKG Odası", "← ECG Room")}</Link>
      <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-start">
        <div className="max-w-xl">
          <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
          <p className="mt-2 text-slate-600">{text}</p>
          <p className="mt-4 text-sm text-slate-500">
            {tx(lang, "Ekip üyesiyseniz", "Team members can")}{" "}
            <Link href={"/giris?next=/ekg/gercek"} className="font-medium text-brand">{tx(lang, "kendi hesabınızla girin", "sign in with their own account")}</Link>.
          </p>
        </div>
        <SinifForm />
      </div>
    </>
  );
}
