import "server-only";
import data from "./ekgBankasi.json";

// 500 sentetik EKG (tools/ekg-bankasi/uret.js üretir). Tarayıcıya yalnızca şifreyle ya da yarışmada tek tek gönderilir.
export type BankaEkg = {
  no: number; konu: string; zor: 1 | 2 | 3; yas: number; c: "E" | "K"; metin: string; tani: string; aciklama: string;
  sec: string[]; dogru: number; mark: Record<string, { c: string; t: string }>; pm?: number; ekg: unknown;
};
export const ekgBankasi = data as unknown as BankaEkg[];
