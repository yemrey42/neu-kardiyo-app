import "server-only";
import { cookies, headers } from "next/headers";
import { currentUserEmail, getSupabaseServerClient } from "./supabaseServer";
import { fold } from "./atlasTopics";

// "Gerçek EKG'ler" erişimi: ekip girişi YA DA stajyerlerin ortak sınıf şifresi.
// Şifre Supabase'de özet (bcrypt) olarak durur; doğru girilince verilen jeton çerezde saklanır.
// Hoca şifreyi değiştirince (EKG Odası → Canlı yarışma → Stajyer şifresi) eski jetonlar geçersiz olur.
export const SINIF_COOKIE = "neu_ekg_sinif";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Drive'daki "EKG" klasörü: kliniğimizin gerçek EKG'leri. */
export const isEkgFolder = (folder: string) => fold(folder).includes("ekg");

export async function sinifGirisiVar(): Promise<boolean> {
  const jeton = (await cookies()).get(SINIF_COOKIE)?.value ?? "";
  if (!UUID.test(jeton)) return false;
  const { data } = await (await getSupabaseServerClient()).rpc("ekg_oturum_gecerli", { p_jeton: jeton });
  return data === true;
}

export async function ekgErisimi(): Promise<boolean> {
  return !!(await currentUserEmail()) || (await sinifGirisiVar());
}

/** Yarışmacı yalnızca o an sorulan sorunun görselini alabilir. */
export async function yarismaGorseli(oyuncu: string, jeton: string, gorsel: string): Promise<boolean> {
  if (!UUID.test(oyuncu) || !UUID.test(jeton)) return false;
  const { data } = await (await getSupabaseServerClient()).rpc("ekg_gorsel_izin", { p_oyuncu: oyuncu, p_jeton: jeton, p_dosya: gorsel });
  return data === true;
}

// Basit hız sınırı (sunucu örneği içinde): IP başına dakikada 10 deneme. Kalıcı sınır veritabanında.
// Sınıf aynı ağdan girebileceği için doğru şifre sayaca eklenmez.
const hits = new Map<string, number[]>();
export type SifreSonucu = "tamam" | "bos" | "yanlis" | "cok" | "hata";

/** Stajyer şifresini dener; doğruysa sınıf çerezini yazar. */
export async function sinifSifresiDene(sifre: string): Promise<SifreSonucu> {
  if (!sifre) return "bos";
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  const recent = (hits.get(ip) ?? []).filter((t) => Date.now() - t < 60_000);
  if (recent.length >= 10) return "cok";
  const { data, error } = await (await getSupabaseServerClient()).rpc("ekg_giris", { p_sifre: sifre });
  if (error) {
    console.error("[ekg] giriş", error.message);
    return "hata";
  }
  if (typeof data !== "string") {
    hits.set(ip, [...recent, Date.now()]);
    return "yanlis";
  }
  (await cookies()).set(SINIF_COOKIE, data, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 60 });
  return "tamam";
}
