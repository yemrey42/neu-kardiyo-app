import "server-only";
import { constants, createDecipheriv, privateDecrypt } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { servicePrivateKey } from "./sheets";
import { currentUserEmail } from "./supabaseServer";

// Yalnızca ekibe açık modül dosyaları (web/gizli/<modül>/). Depo herkese açık olduğu için içerik şifreli tutulur
// (tools/genetik-kmp/sifrele.mjs) ve sunucuda servis hesabının özel anahtarıyla açılır.
export type GizliModul = "genetik-kmp" | "artefakt-atlasi" | "sag-kalp";
export type ModulDosyasi = { file: string; type: string; cache?: boolean };

const yol = (modul: GizliModul, file: string) => join(process.cwd(), "gizli", modul, file);

const anahtarlar = new Map<GizliModul, Promise<Buffer>>();

async function unwrapKey(modul: GizliModul) {
  const wrapped = JSON.parse(await readFile(yol(modul, "anahtar.json"), "utf8")) as string[];
  const key = servicePrivateKey();
  for (const w of wrapped) {
    try {
      const out = privateDecrypt({ key, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha256" }, Buffer.from(w, "base64"));
      if (out.length === 32) return out;
    } catch {
      // Başka bir anahtar için sarılmış; sıradakini dene.
    }
  }
  throw new Error(`${modul} dosyaları bu servis hesabı anahtarıyla açılamadı; anahtar değiştiyse sifrele.mjs yeniden çalıştırılmalı.`);
}

/** Dosya anahtarı açılabiliyor mu? Başarısızsa bir sonraki istekte yeniden denenir. */
function modulAnahtari(modul: GizliModul) {
  let aes = anahtarlar.get(modul);
  if (!aes) {
    aes = unwrapKey(modul).catch((e) => {
      anahtarlar.delete(modul);
      throw e;
    });
    anahtarlar.set(modul, aes);
  }
  return aes;
}

/** Dosyanın açılmış içeriği. */
async function modulDosyasi(modul: GizliModul, file: string) {
  const [key, raw] = await Promise.all([modulAnahtari(modul), readFile(yol(modul, `${file}.enc`))]);
  const d = createDecipheriv("aes-256-gcm", key, raw.subarray(0, 12), { authTagLength: 16 });
  d.setAuthTag(raw.subarray(12, 28));
  return gunzipSync(Buffer.concat([d.update(raw.subarray(28)), d.final()]));
}

const fail = (status: number, msg: string) =>
  new Response(msg, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });

const CHUNK = 256 * 1024;

/** /api/<modül>?d=<ad> isteğinin yanıtı: ?d=tr varsayılan. Yalnızca giriş yapan ekibe verilir. */
export async function gizliModulYaniti(request: Request, modul: GizliModul, dosyalar: Record<string, ModulDosyasi>) {
  const d = new URL(request.url).searchParams.get("d") ?? "tr";
  if (!Object.hasOwn(dosyalar, d)) return fail(404, "Dosya bulunamadı.");
  const { file, type, cache } = dosyalar[d];
  try {
    // Girişten önce bakılır: yayın sonrası anahtar sorunu girişsiz de 503 olarak görülebilsin (içerik sızmaz).
    await modulAnahtari(modul);
  } catch (e) {
    console.error(`[${modul}]`, e);
    return fail(503, "Modül şu an açılamıyor.");
  }
  if (!(await currentUserEmail())) {
    // Adres doğrudan sekmede açıldıysa giriş sayfasına götür.
    if (request.headers.get("sec-fetch-dest") === "document")
      return new Response(null, { status: 307, headers: { Location: `${d === "en" ? "/en" : ""}/eko-odasi/${modul}`, "Cache-Control": "no-store" } });
    return fail(401, "Giriş gerekli.");
  }
  // Sıkıştırmayı sunucu/CDN yapar; elle verilen Content-Encoding başlığı yolda düşebiliyor.
  const body = await modulDosyasi(modul, file);
  // Parça parça gönderilir: Vercel tek parça yanıtları 4,5 MB ile sınırlar.
  let at = 0;
  const stream = new ReadableStream<Uint8Array>({
    pull(c) {
      if (at >= body.length) return c.close();
      c.enqueue(new Uint8Array(body.subarray(at, (at += CHUNK))));
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": type,
      "Cache-Control": cache ? "private, max-age=3600" : "private, no-cache",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
    },
  });
}
