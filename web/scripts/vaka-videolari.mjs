// Derlemeden önce çalışır (package.json "build"): Drive'daki "Neu vakalar" videolarını public/vaka-video/ altına indirir.
// Statik dosyayı Vercel CDN'i Range (206) ile verir: video inerken oynar (iPhone dahil) ve "Fast Origin Transfer" kotasına yazılmaz.
// Liste lib/vakaVideolari.json'a yazılır. İndirilemeyen ya da sonradan eklenen video /api/soru-medya üzerinden oynamaya devam eder;
// bu yüzden buradaki hiçbir hata derlemeyi durdurmaz. Hasta videoları depoya girmez (.gitignore).
import { mkdir, rm, writeFile } from "node:fs/promises";
import { JWT } from "google-auth-library";

const FOLDER = process.env.QUESTION_MEDIA_FOLDER_ID || "1PkQu5DBmYKKNrLBHQtnLJwCyNgM6f2OQ"; // lib/driveMedia.ts ile aynı
const DRIVE = "https://www.googleapis.com/drive/v3/files";
const EXT = { "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" };
const MAX_FILE = 80 * 1024 * 1024;
const MAX_TOTAL = 500 * 1024 * 1024;
const OUT = "public/vaka-video";

const fold = (s) => s.toLowerCase().replace(/ı/g, "i").normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
// lib/watermark.ts isOwnCaseFolder ile aynı kural; şifreli EKG klasörü hiçbir zaman alınmaz.
const ownCase = (name) => {
  const f = fold(name);
  return !f.includes("doppler") && !f.includes("ekg") && (f.includes("neu") || f.includes("vaka"));
};

async function token() {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  const c = raw ? JSON.parse(raw) : { client_email: process.env.GOOGLE_CLIENT_EMAIL, private_key: process.env.GOOGLE_PRIVATE_KEY };
  if (!c.client_email || !c.private_key) return null;
  const client = new JWT({
    email: c.client_email.trim().replace(/^["']|["']$/g, ""),
    key: c.private_key.trim().replace(/^["']|["'],?$/g, "").replace(/\\n/g, "\n").replace(/\r/g, ""),
    scopes: ["https://www.googleapis.com/auth/drive.readonly"],
  });
  return (await client.getAccessToken()).token;
}

async function main() {
  const auth = process.env.VAKA_VIDEO_TOKEN || (await token()); // VAKA_VIDEO_TOKEN: yalnızca yerel deneme
  if (!auth) return console.log("[vaka-video] Google hesabı tanımlı değil, atlandı.");
  const get = async (url) => {
    const res = await fetch(url, { headers: { Authorization: `Bearer ${auth}` }, signal: AbortSignal.timeout(60_000) });
    if (!res.ok) throw new Error(`Drive ${res.status}`);
    return res;
  };
  const list = async (folder) => {
    const out = [];
    let pageToken = "";
    do {
      const p = new URLSearchParams({
        q: `'${folder}' in parents and trashed = false`,
        fields: "nextPageToken,files(id,name,mimeType,size,md5Checksum)",
        pageSize: "1000",
        supportsAllDrives: "true",
        includeItemsFromAllDrives: "true",
        ...(pageToken ? { pageToken } : {}),
      });
      const d = await (await get(`${DRIVE}?${p}`)).json();
      out.push(...(d.files ?? []));
      pageToken = d.nextPageToken ?? "";
    } while (pageToken);
    return out;
  };

  const folders = (await list(FOLDER)).filter((f) => f.mimeType === "application/vnd.google-apps.folder" && ownCase(f.name));
  const videos = (await Promise.all(folders.map((f) => list(f.id)))).flat().filter((f) => EXT[f.mimeType] && f.md5Checksum && Number(f.size) <= MAX_FILE);
  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });
  const map = {};
  let total = 0;
  const queue = videos.filter((f) => (total += Number(f.size)) <= MAX_TOTAL);
  const worker = async () => {
    for (let f = queue.shift(); f; f = queue.shift()) {
      try {
        const body = Buffer.from(await (await get(`${DRIVE}/${f.id}?alt=media&supportsAllDrives=true`)).arrayBuffer());
        if (body.length !== Number(f.size)) throw new Error("eksik indi");
        const file = `${f.md5Checksum}.${EXT[f.mimeType]}`;
        await writeFile(`${OUT}/${file}`, body);
        map[f.id] = { md5: f.md5Checksum, file };
      } catch (e) {
        console.warn(`[vaka-video] ${f.id} alınamadı: ${e.message}`);
      }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  await writeFile("lib/vakaVideolari.json", `${JSON.stringify(map, null, 2)}\n`);
  console.log(`[vaka-video] ${Object.keys(map).length}/${videos.length} video hazır.`);
}

main().catch((e) => console.warn(`[vaka-video] atlandı: ${e.message}`));
