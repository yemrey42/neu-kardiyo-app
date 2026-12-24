// EKG Odası canlı yarışması: tarayıcıda kullanılan ortak tipler ve Supabase çağrıları (supabase/ekg-odasi.sql).
import { splitPath, type Lang } from "./i18n";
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

/** "56 yaş, erkek" / "56-year-old man" */
export function kisiMetni(lang: Lang, yas: number, c: string): string {
  if (lang !== "en") return `${yas} yaş, ${c === "K" ? "kadın" : "erkek"}`;
  return `${yas}-year-old ${c === "K" ? (yas < 18 ? "girl" : "woman") : yas < 18 ? "boy" : "man"}`;
}

// Veritabanı fonksiyonlarının (supabase/ekg-odasi.sql) döndürdüğü iletilerin İngilizcesi
const ILETI_EN: Record<string, string> = {
  "yetki yok": "You do not have permission.",
  "Şifre en az 6 karakter olmalı.": "The password must be at least 6 characters.",
  "Soru listesi geçersiz.": "The question list is not valid.",
  "Yarışma bulunamadı.": "Quiz not found.",
  "Bu kodla açık bir yarışma yok.": "There is no open quiz with this code.",
  "En az 2 harfli bir ad yaz.": "Enter a name with at least 2 letters.",
  "Yarışma dolu.": "The quiz is full.",
  "Bu ad alınmış, başka bir ad dene.": "This name is taken, try another one.",
  "Yarışma altyapısı henüz kurulmamış (supabase/ekg-odasi.sql).": "The quiz is not set up yet (supabase/ekg-odasi.sql).",
  "Bağlantı kurulamadı.": "Connection failed.",
};
/** İletiyi sayfanın diline çevirir. */
export const ileti = (m: string) => (splitPath(window.location.pathname).lang === "en" ? ILETI_EN[m] ?? m : m);

export async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await getSupabaseBrowserClient().rpc(fn, args);
  if (error) {
    // PGRST202: fonksiyon yok, yani ekg-odasi.sql henüz çalıştırılmamış.
    throw new Error(ileti(error.code === "PGRST202" ? "Yarışma altyapısı henüz kurulmamış (supabase/ekg-odasi.sql)." : error.message || "Bağlantı kurulamadı."));
  }
  return data as T;
}
