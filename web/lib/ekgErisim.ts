import "server-only";
import { cookies } from "next/headers";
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
