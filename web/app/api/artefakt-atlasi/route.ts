import { gizliModulYaniti, type ModulDosyasi } from "@/lib/gizliModul";

// Artefakt atlasının dosyaları: ?d=tr (varsayılan), ?d=en, ?d=kucuk (küçük resimler), ?d=sekil-1 … sekil-45.
// Yalnızca giriş yapan ekibe.
const DOSYALAR: Record<string, ModulDosyasi> = {
  tr: { file: "modul.html", type: "text/html; charset=utf-8" },
  en: { file: "modul-en.html", type: "text/html; charset=utf-8" },
  kucuk: { file: "kucuk.js", type: "text/javascript; charset=utf-8", cache: true },
};
for (let i = 1; i <= 45; i++) DOSYALAR[`sekil-${i}`] = { file: `sekil-${i}.webp`, type: "image/webp", cache: true };

export const GET = (request: Request) => gizliModulYaniti(request, "artefakt-atlasi", DOSYALAR);
