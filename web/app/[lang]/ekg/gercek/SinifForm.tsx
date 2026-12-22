"use client";

import { useActionState } from "react";
import { sinifGiris, type SinifState } from "./actions";
import { useLang, useT } from "@/lib/useLang";

export function SinifForm({ next }: { next: string }) {
  const lang = useLang();
  const t = useT();
  const [state, action, pending] = useActionState<SinifState, FormData>(sinifGiris, null);
  return (
    <form action={action} className="w-full max-w-sm space-y-3 rounded-xl border border-slate-200 bg-white p-5">
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="next" value={next} />
      <label className="block text-sm font-medium">
        {t("Stajyer şifresi", "Class password")}
        <input name="sifre" type="password" required autoComplete="current-password" className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-base" />
      </label>
      {state && <p role="alert" className="text-sm text-red-700">{state.message}</p>}
      <button disabled={pending} className="rounded bg-brand px-4 py-2 font-medium text-white hover:bg-brand-dark disabled:opacity-60">
        {pending ? t("Kontrol ediliyor…", "Checking…") : t("Giriş", "Sign in")}
      </button>
    </form>
  );
}
