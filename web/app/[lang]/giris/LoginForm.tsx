"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";
import { localHref, tx } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";

export function LoginForm({ next = "/calismalar" }: { next?: string }) {
  const lang = useLang();
  const [state, action, pending] = useActionState<LoginState, FormData>(login, null);
  return (
    <form action={action} className="max-w-sm space-y-3 rounded-xl border border-slate-200 bg-white p-5">
      <input type="hidden" name="next" value={localHref(lang, next)} />
      <input type="hidden" name="lang" value={lang} />
      <label className="block text-sm font-medium">
        {tx(lang, "E-posta", "Email")}
        <input name="email" type="email" required defaultValue={state?.email} key={state?.email} autoComplete="email" className="mt-1 block w-full rounded border px-3 py-2" />
      </label>
      <label className="block text-sm font-medium">
        {tx(lang, "Şifre", "Password")}
        <input name="password" type="password" required autoComplete="current-password" className="mt-1 block w-full rounded border px-3 py-2" />
      </label>
      <button disabled={pending} className="w-full rounded bg-brand px-4 py-2 text-white disabled:opacity-60">
        {pending ? tx(lang, "Giriş yapılıyor...", "Signing in...") : tx(lang, "Giriş", "Sign in")}
      </button>
      {state && !state.ok && <p className="text-sm text-red-700">{state.message}</p>}
      <p className="text-xs text-slate-500">
        {tx(lang, "Hesaplar yönetici tarafından açılır. Şifrenizi unuttuysanız yöneticiye başvurun.", "Accounts are created by the administrator. If you forgot your password, contact the administrator.")}
      </p>
    </form>
  );
}
