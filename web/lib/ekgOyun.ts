// EKG Odası canlı yarışması: tarayıcıda kullanılan ortak tipler ve Supabase çağrıları (supabase/ekg-odasi.sql).
import { getSupabaseBrowserClient } from "./supabase";

export type OyunSoru = { metin: string; secenekler: { h: string; m: string }[]; dogru: string; aciklama: string; gorsel: string };
export type OyunDurum = "lobi" | "soru" | "cevap" | "bitti";

export type Yonetim = {
  id: string; kod: string; durum: OyunDurum; sira: number; sure: number; sorular: OyunSoru[]; tarih: string; gecen: number | null;
  oyuncular: { id: string; ad: string; puan: number; dogru: number }[];
  cevaplar: { o: string; s: number; h: string; d: boolean }[];
};

export type OyuncuGorunum = {
  ad: string; kod: string; durum: OyunDurum; sira: number; toplam: number; sure: number;
  metin?: string; secenekler?: { h: string; m: string }[]; gorsel?: string; secim?: string | null; gecen?: number;
  dogru?: string; aciklama?: string; kazanilan?: number; puan?: number; yer?: number; kisi?: number; dogruSayi?: number;
};

export type OyunKimlik = { oyuncu: string; jeton: string };

export async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await getSupabaseBrowserClient().rpc(fn, args);
  if (error) {
    // PGRST202: fonksiyon yok, yani ekg-odasi.sql henüz çalıştırılmamış.
    throw new Error(error.code === "PGRST202" ? "Yarışma altyapısı henüz kurulmamış (supabase/ekg-odasi.sql)." : error.message || "Bağlantı kurulamadı.");
  }
  return data as T;
}
