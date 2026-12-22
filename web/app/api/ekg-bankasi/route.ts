import { ekgBankasi } from "@/lib/ekgBankasi";
import { ekgErisimi, yarismaGorseli } from "@/lib/ekgErisim";

// GET            → 500 EKG'nin tamamı; ekip girişi ya da stajyer şifresi gerekir.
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
