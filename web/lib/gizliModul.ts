import "server-only";
import { constants, createDecipheriv, privateDecrypt } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { servicePrivateKey } from "./sheets";

// Yalnızca ekibe açık modül dosyaları. Depo herkese açık olduğu için içerik şifreli tutulur
// (tools/genetik-kmp/sifrele.mjs) ve sunucuda servis hesabının özel anahtarıyla açılır.
const DIR = join(process.cwd(), "gizli", "genetik-kmp");

export const MODUL_DOSYALARI = {
  tr: { file: "modul.html", type: "text/html; charset=utf-8" },
  en: { file: "modul-en.html", type: "text/html; charset=utf-8" },
  gorseller: { file: "gorseller.js", type: "text/javascript; charset=utf-8" },
} as const;

let aes: Promise<Buffer> | undefined;

async function unwrapKey() {
  const wrapped = JSON.parse(await readFile(join(DIR, "anahtar.json"), "utf8")) as string[];
  const key = servicePrivateKey();
  for (const w of wrapped) {
    try {
      const out = privateDecrypt({ key, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha256" }, Buffer.from(w, "base64"));
      if (out.length === 32) return out;
    } catch {
      // Başka bir anahtar için sarılmış; sıradakini dene.
    }
  }
  throw new Error("Genetik KMP dosyaları bu servis hesabı anahtarıyla açılamadı; anahtar değiştiyse sifrele.mjs yeniden çalıştırılmalı.");
}

/** Dosya anahtarı açılabiliyor mu? Başarısızsa bir sonraki istekte yeniden denenir. */
export function modulAnahtari() {
  aes ??= unwrapKey().catch((e) => {
    aes = undefined;
    throw e;
  });
  return aes;
}

/** Dosyanın açılmış içeriği. */
export async function modulDosyasi(file: string) {
  const [key, raw] = await Promise.all([modulAnahtari(), readFile(join(DIR, `${file}.enc`))]);
  const d = createDecipheriv("aes-256-gcm", key, raw.subarray(0, 12), { authTagLength: 16 });
  d.setAuthTag(raw.subarray(12, 28));
  return gunzipSync(Buffer.concat([d.update(raw.subarray(28)), d.final()]));
}
