// Modül dosyalarını şifreleyip web/gizli/genetik-kmp/ içine yazar (depo herkese açık olduğu için düz hâlleri eklenmez).
// Her dosya rastgele bir AES-256 anahtarıyla şifrelenir; bu anahtar da servis hesabının Google'da yayımlanan
// AÇIK anahtar(lar)ıyla sarılır. Yalnızca Vercel'deki GOOGLE_PRIVATE_KEY açabilir; yeni bir sır gerekmez.
// Kullanım: node tools/genetik-kmp/sifrele.mjs KLASOR [HEDEF] [ACIK_ANAHTAR.pem]
//   KLASOR içinde modul.html, modul-en.html ve gorseller.js bulunur. ACIK_ANAHTAR yalnızca yerel deneme içindir.
import { createCipheriv, createPublicKey, constants, publicEncrypt, randomBytes, X509Certificate } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const HESAP = "veri-giris-robotu@kardiyo42.iam.gserviceaccount.com";
const [src, dst = join(dirname(fileURLToPath(import.meta.url)), "../../web/gizli/genetik-kmp"), pem] = process.argv.slice(2);

let keys;
if (pem) keys = [createPublicKey(readFileSync(pem))];
else {
  const res = await fetch(`https://www.googleapis.com/service_accounts/v1/metadata/x509/${HESAP}`);
  if (!res.ok) throw new Error(`Açık anahtarlar alınamadı: ${res.status}`);
  keys = Object.values(await res.json()).map((c) => new X509Certificate(c).publicKey);
}

const aes = randomBytes(32);
mkdirSync(dst, { recursive: true });
for (const f of ["modul.html", "modul-en.html", "gorseller.js"]) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", aes, iv);
  const body = Buffer.concat([c.update(gzipSync(readFileSync(join(src, f)), { level: 9 })), c.final()]);
  // Dosya düzeni: 12 bayt iv + 16 bayt doğrulama etiketi + gzip'lenmiş içeriğin şifreli hâli
  writeFileSync(join(dst, `${f}.enc`), Buffer.concat([iv, c.getAuthTag(), body]));
}
const wrapped = keys.map((key) =>
  publicEncrypt({ key, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha256" }, aes).toString("base64"),
);
writeFileSync(join(dst, "anahtar.json"), JSON.stringify(wrapped, null, 1) + "\n");
console.log(`${keys.length} açık anahtar için şifrelendi: ${dst}`);
