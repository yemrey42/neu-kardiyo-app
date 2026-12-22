import { ekgBankasi } from "@/lib/ekgBankasi";
import { ekgErisimi, sinifSifresiDene, yarismaGorseli } from "@/lib/ekgErisim";

// GET            → 500 EKG'nin tamamı; ekip girişi ya da stajyer şifresi gerekir.
// POST {sifre}   → stajyer şifresiyle giriş; doğruysa sınıf çerezi yazılır.
// GET ?no=12     → yalnızca o EKG'nin çizim verisi (tanı yok); yarışmacı ancak o an sorulan EKG'yi alabilir.
const json = (status: number, body: unknown) => Response.json(body, { status, headers: { "Cache-Control": status === 200 ? "private, max-age=600" : "no-store", Vary: "Cookie, x-ekg-jeton" } });

export async function GET(request: Request) {
  const no = new URL(request.url).searchParams.get("no");
  if (no === null) return (await ekgErisimi()) ? json(200, ekgBankasi) : json(401, { error: "Giriş gerekli." });
  const e = /^\d{1,3}$/.test(no) ? ekgBankasi[Number(no) - 1] : undefined;
  if (!e) return json(404, { error: "EKG bulunamadı." });
  const izin = (await ekgErisimi()) || (await yarismaGorseli(request.headers.get("x-ekg-oyuncu") ?? "", request.headers.get("x-ekg-jeton") ?? "", `banka:${e.no}`));
  return izin ? json(200, { no: e.no, ekg: e.ekg }) : json(401, { error: "Giriş gerekli." });
}

const HATA = {
  bos: [400, "Şifreyi yazın."],
  yanlis: [401, "Şifre yanlış."],
  cok: [429, "Çok fazla deneme yapıldı. Bir dakika sonra tekrar deneyin."],
  hata: [503, "Şu anda giriş yapılamıyor. Biraz sonra tekrar deneyin."],
} as const;

export async function POST(request: Request) {
  const govde: unknown = await request.json().catch(() => null);
  const sifre = govde && typeof govde === "object" && "sifre" in govde && typeof govde.sifre === "string" ? govde.sifre.trim().slice(0, 200) : "";
  const sonuc = await sinifSifresiDene(sifre);
  return sonuc === "tamam" ? new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } }) : json(HATA[sonuc][0], { error: HATA[sonuc][1] });
}
