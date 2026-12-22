"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabaseServer";
import { SINIF_COOKIE } from "@/lib/ekgErisim";
import { asLang, localHref, tx } from "@/lib/i18n";

export type SinifState = { message: string } | null;

// Basit hız sınırı (sunucu örneği içinde): IP başına dakikada 10 deneme. Kalıcı sınır veritabanında.
// Sınıf aynı ağdan girebileceği için doğru şifre sayaca eklenmez.
const hits = new Map<string, number[]>();

export async function sinifGiris(_prev: SinifState, formData: FormData): Promise<SinifState> {
  const lang = asLang(String(formData.get("lang") ?? ""));
  const sifre = String(formData.get("sifre") ?? "").trim();
  if (!sifre) return { message: tx(lang, "Şifreyi yazın.", "Enter the password.") };
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  const recent = (hits.get(ip) ?? []).filter((t) => Date.now() - t < 60_000);
  if (recent.length >= 10) return { message: tx(lang, "Çok fazla deneme yapıldı. Bir dakika sonra tekrar deneyin.", "Too many attempts. Try again in a minute.") };
  const { data, error } = await (await getSupabaseServerClient()).rpc("ekg_giris", { p_sifre: sifre });
  if (error) {
    console.error("[ekg] giriş", error.message);
    return { message: tx(lang, "Şu anda giriş yapılamıyor. Biraz sonra tekrar deneyin.", "Sign-in is unavailable right now. Try again shortly.") };
  }
  if (typeof data !== "string") {
    hits.set(ip, [...recent, Date.now()]);
    return { message: tx(lang, "Şifre yanlış.", "Incorrect password.") };
  }
  (await cookies()).set(SINIF_COOKIE, data, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 60 });
  const next = String(formData.get("next") ?? "");
  redirect(localHref(lang, next === "/ekg/gercek" ? next : "/ekg/okuma"));
}
