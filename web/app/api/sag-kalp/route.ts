import { gizliModulYaniti, type ModulDosyasi } from "@/lib/gizliModul";

// Sağ kalp modülünün dosyaları: ?d=tr (varsayılan), ?d=en, ?d=kucuk (küçük resimler), ?d=sekil-0 … sekil-43.
// Yalnızca giriş yapan ekibe.
const DOSYALAR: Record<string, ModulDosyasi> = {
  tr: { file: "modul.html", type: "text/html; charset=utf-8" },
  en: { file: "modul-en.html", type: "text/html; charset=utf-8" },
  kucuk: { file: "kucuk.js", type: "text/javascript; charset=utf-8", cache: true },
};
for (let i = 0; i < 44; i++) DOSYALAR[`sekil-${i}`] = { file: `sekil-${i}.jpg`, type: "image/jpeg", cache: true };

export const GET = (request: Request) => gizliModulYaniti(request, "sag-kalp", DOSYALAR);
