import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import Link from "@/components/LocalLink";
import { currentUser, canEditNews } from "@/lib/supabaseServer";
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
  const user = await currentUser();
  const email = user?.email;
  const raw = (await searchParams).next ?? "";
  // Yalnızca site içi adreslere geri dönülür.
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : undefined;
  return (
    <div className="max-w-md">
      <PageTitle
        title={tx(lang, "Ekip Girişi", "Team Sign-in")}
        desc={tx(
          lang,
          "Klinik çalışmalar, Asistan Odası ve Eko Odası için e-posta ve şifrenizle giriş yapın.",
          "Sign in with your email and password for Clinical Studies, the Residents' Room and the Echo Room.",
        )}
      />
      {email ? (
        <form action={logout} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 text-sm">
          <input type="hidden" name="lang" value={lang} />
          <input type="hidden" name="next" value={localHref(lang, "/giris")} />
          <p>{tx(lang, "Giriş yapıldı:", "Signed in as")} <b>{email}</b></p>
          {canEditNews(user) && (
            <p>
              <Link href="/haberler/yonet" className="font-semibold text-brand hover:underline">{tx(lang, "Haber Yönetimi →", "News admin →")}</Link>
            </p>
          )}
          <button className="rounded border px-3 py-1">{tx(lang, "Çıkış", "Sign out")}</button>
        </form>
      ) : (
        <LoginForm next={next} />
      )}
    </div>
  );
}
