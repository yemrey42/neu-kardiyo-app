import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import Link from "next/link";
import { currentUser, canEditNews } from "@/lib/supabaseServer";
import { LoginForm } from "./LoginForm";
import { logout } from "./actions";

export const metadata: Metadata = { title: "Giriş" };
export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await currentUser();
  const email = user?.email;
  const raw = (await searchParams).next ?? "";
  // Yalnızca site içi adreslere geri dönülür.
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : undefined;
  return (
    <div className="max-w-md">
      <PageTitle title="Ekip Girişi" desc="Klinik çalışmalar, Asistan Odası ve Ekokardiyografi Odası için e-posta ve şifrenizle giriş yapın." />
      {email ? (
        <form action={logout} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 text-sm">
          <p>Giriş yapıldı: <b>{email}</b></p>
          {canEditNews(user) && (
            <p>
              <Link href="/haberler/yonet" className="font-semibold text-brand hover:underline">Haber Yönetimi →</Link>
            </p>
          )}
          <button className="rounded border px-3 py-1">Çıkış</button>
        </form>
      ) : (
        <LoginForm next={next} />
      )}
    </div>
  );
}
