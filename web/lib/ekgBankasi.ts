import "server-only";
import data from "./ekgBankasi.json";
import enData from "./ekgBankasiEn.json";
import type { Lang } from "./i18n";

// 500 sentetik EKG (tools/ekg-bankasi/uret.js üretir). Tarayıcıya yalnızca şifreyle ya da yarışmada tek tek gönderilir.
export type BankaEkg = {
  no: number; konu: string; zor: 1 | 2 | 3; yas: number; c: "E" | "K"; metin: string; tani: string; aciklama: string;
  sec: string[]; dogru: number; mark: Record<string, { c: string; t: string }>; pm?: number; ekg: unknown;
};
export const ekgBankasi = data as unknown as BankaEkg[];
const en = enData as Record<"terim" | "metin" | "aciklama", Record<string, string>>;

// İngilizce metinler Türkçe metne göre eşlenir (ekgBankasiEn.json); karşılığı yoksa Türkçesi gösterilir.
// konu Türkçe kalır (Yaklaşım gruplarıyla eşleşen anahtar), ekranda konuAd kullanılır.
const cevir = (tablo: Record<string, string>, s: string) => tablo[s] ?? s;
let ingilizce: (BankaEkg & { konuAd: string })[] | null = null;
export function ekgBankasiDilde(lang: Lang): (BankaEkg & { konuAd?: string })[] {
  if (lang !== "en") return ekgBankasi;
  return (ingilizce ??= ekgBankasi.map((e) => ({
    ...e,
    konuAd: cevir(en.terim, e.konu),
    metin: cevir(en.metin, e.metin),
    tani: cevir(en.terim, e.tani),
    aciklama: cevir(en.aciklama, e.aciklama),
    sec: e.sec.map((s) => cevir(en.terim, s)),
    mark: Object.fromEntries(Object.entries(e.mark).map(([l, m]) => [l, { ...m, t: cevir(en.terim, m.t) }])),
  })));
}
