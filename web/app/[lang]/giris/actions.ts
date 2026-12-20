"use server";

import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabaseServer";
import { asLang, localHref, tx } from "@/lib/i18n";

export type LoginState = { ok: boolean; message: string; email?: string } | null;

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const lang = asLang(String(formData.get("lang") ?? ""));
  const fallback = localHref(lang, "/calismalar");
  const next = String(formData.get("next") ?? fallback);
  if (!email || !password) return { ok: false, message: tx(lang, "E-posta ve şifre girin.", "Enter your email and password.") };

  let error: unknown;
  let role: unknown;
  try {
    const supabase = await getSupabaseServerClient();
    const res = await supabase.auth.signInWithPassword({ email, password });
    error = res.error;
    role = res.data.user?.app_metadata?.role;
  } catch (e) {
    return { ok: false, message: (e as Error).message };
  }
  if (error) return { ok: false, message: tx(lang, "E-posta veya şifre hatalı.", "Incorrect email or password."), email };
  // Yalnızca haber paylaşımı yetkisi olan hesap doğrudan Haber Yönetimi'ne gider.
  if (role === "editor") redirect("/haberler/yonet");
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : fallback);
}

export async function logout(formData: FormData) {
  const supabase = await getSupabaseServerClient();
  await supabase.auth.signOut();
  const lang = asLang(String(formData.get("lang") ?? ""));
  redirect(String(formData.get("next") ?? localHref(lang, "/giris")));
}
