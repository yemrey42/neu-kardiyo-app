import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { currentUserEmail } from "@/lib/supabaseServer";
import { getLang } from "@/lib/lang";
import { localHref, tx } from "@/lib/i18n";
import { LoginForm } from "./LoginForm";
import { logout } from "./actions";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "Giriş", "Sign in") };
}
export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const lang = await getLang();
  const email = await currentUserEmail();
  const raw = (await searchParams).next ?? "";
  // Yalnızca site içi adreslere geri dönülür.
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : undefined;
  return (
    <div className="max-w-md">
      <PageTitle
        title={tx(lang, "Ekip Girişi", "Team Sign-in")}
        desc={tx(
          lang,
          "Klinik çalışmalar, Asistan Odası ve Ekokardiyografi Odası için e-posta ve şifrenizle giriş yapın.",
          "Sign in with your email and password for Clinical Studies, the Residents' Room and the Echocardiography Room.",
        )}
      />
      {email ? (
        <form action={logout} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 text-sm">
          <input type="hidden" name="lang" value={lang} />
          <input type="hidden" name="next" value={localHref(lang, "/giris")} />
          <p>{tx(lang, "Giriş yapıldı:", "Signed in as")} <b>{email}</b></p>
          <button className="rounded border px-3 py-1">{tx(lang, "Çıkış", "Sign out")}</button>
        </form>
      ) : (
        <LoginForm next={next} />
      )}
    </div>
  );
}
