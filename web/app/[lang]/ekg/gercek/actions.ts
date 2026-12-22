"use server";

import { redirect } from "next/navigation";
import { sinifSifresiDene } from "@/lib/ekgErisim";
import { asLang, localHref, tx } from "@/lib/i18n";

export type SinifState = { message: string } | null;

export async function sinifGiris(_prev: SinifState, formData: FormData): Promise<SinifState> {
  const lang = asLang(String(formData.get("lang") ?? ""));
  switch (await sinifSifresiDene(String(formData.get("sifre") ?? "").trim())) {
    case "bos": return { message: tx(lang, "Şifreyi yazın.", "Enter the password.") };
    case "cok": return { message: tx(lang, "Çok fazla deneme yapıldı. Bir dakika sonra tekrar deneyin.", "Too many attempts. Try again in a minute.") };
    case "hata": return { message: tx(lang, "Şu anda giriş yapılamıyor. Biraz sonra tekrar deneyin.", "Sign-in is unavailable right now. Try again shortly.") };
    case "yanlis": return { message: tx(lang, "Şifre yanlış.", "Incorrect password.") };
  }
  redirect(localHref(lang, "/ekg/gercek"));
}
