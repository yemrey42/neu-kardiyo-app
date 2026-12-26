import { gizliModulYaniti } from "@/lib/gizliModul";

// Genetik KMP modülünün dosyaları: ?d=tr (varsayılan), ?d=en, ?d=gorseller. Yalnızca giriş yapan ekibe.
const DOSYALAR = {
  tr: { file: "modul.html", type: "text/html; charset=utf-8" },
  en: { file: "modul-en.html", type: "text/html; charset=utf-8" },
  gorseller: { file: "gorseller.js", type: "text/javascript; charset=utf-8", cache: true },
};

export const GET = (request: Request) => gizliModulYaniti(request, "genetik-kmp", DOSYALAR);
