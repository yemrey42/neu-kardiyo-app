import { googleConfigured } from "@/lib/sheets";
import { driveIndex, driveToken, nameKey, type DriveFile } from "@/lib/driveMedia";
import { isOwnCaseFolder, watermarkImage } from "@/lib/watermark";
import { currentUserEmail } from "@/lib/supabaseServer";
import { isEkgFolder, sinifGirisiVar, yarismaGorseli } from "@/lib/ekgErisim";

// Soru görsellerini/videolarını Streamlit'in kullandığı Drive klasöründen (ve alt klasörlerinden)
// servis hesabıyla okuyup tarayıcıya aktarır. Klasörün herkese açık olması gerekmez; jeton tarayıcıya gitmez.
// Yalnızca bu klasördeki dosyalar verilir (kimlikle istense bile başka Drive dosyalarına erişim yok).

const DRIVE = "https://www.googleapis.com/drive/v3/files";
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "video/mp4", "video/webm", "video/ogg", "video/quicktime"]);

// Kendi vaka videolarımız parça parça (?p=0,1,…) verilir. Oynatıcının kendi istekleri Range içerdiği için 206 döner ve CDN 206'yı
// önbelleğe almaz; her izlenme fonksiyondan baştan aktarılıyordu. Parçalar 200 döner ve CDN'in 10 MB sınırının altındadır.
const PART = 4 * 1024 * 1024;
const PUBLIC_CACHE = "public, max-age=86400, s-maxage=2592000";

const fail = (status: number, msg: string) => new Response(msg, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const name = params.get("f")?.trim() ?? "";
  const id = params.get("id")?.trim() ?? "";
  const part = params.get("p");
  if (part !== null && !/^\d{1,3}$/.test(part)) return fail(400, "Geçersiz parça.");
  if (id ? !/^[A-Za-z0-9_-]{10,200}$/.test(id) : !name || name.length > 250 || /[\\/]/.test(name))
    return fail(400, "Geçersiz dosya adı.");
  if (!googleConfigured()) return fail(503, "Google servis hesabı tanımlı değil.");
  try {
    const find = (ix: Awaited<ReturnType<typeof driveIndex>>): DriveFile[] =>
      id ? [ix.byId.get(id)].filter((f): f is DriveFile => !!f) : (ix.byName.get(nameKey(name)) ?? []);
    let index = await driveIndex();
    let matches = find(index);
    // Yeni yüklenen dosya listede yoksa (liste 30 sn'den eskiyse) bir kez yenile.
    if (!matches.length && Date.now() - index.at > 30_000) {
      index = await driveIndex(true);
      matches = find(index);
    }
    if (matches.length !== 1) return fail(404, matches.length ? "Aynı adda birden fazla dosya var." : "Dosya bulunamadı.");
    const file = matches[0];
    if (!ALLOWED.has(file.mimeType)) return fail(415, "Desteklenmeyen dosya biçimi.");

    const own = isOwnCaseFolder(file.folder);
    // Kendi vakalarımız herkese açık; soru bankası ve Doppler görselleri yalnızca giriş yapanlara.
    // "EKG" klasörü ek olarak sınıf şifresiyle girenlere ve canlı yarışmada o anki soru için yarışmacılara açılır.
    const ekgIzni = async () =>
      isEkgFolder(file.folder) &&
      ((await sinifGirisiVar()) || (await yarismaGorseli(request.headers.get("x-ekg-oyuncu") ?? "", request.headers.get("x-ekg-jeton") ?? "", `drive:${file.id}`)));
    if (!own && !(await currentUserEmail()) && !(await ekgIzni())) return fail(401, "Giriş gerekli.");
    // Kendi vakalarımız: dosya adresi doğrudan sekmede açılıp kaydedilemesin (yalnızca sayfa içinden gösterilir).
    if (own && request.headers.get("sec-fetch-dest") === "document") return fail(403, "Bu görüntü yalnızca site içinde görüntülenebilir.");

    const token = await driveToken();

    // Kendi vaka görsellerimize "Dr. YEY" filigranı görüntünün kendisine işlenir.
    if (own && file.mimeType.startsWith("image/")) {
      const res = await fetch(`${DRIVE}/${file.id}?alt=media&supportsAllDrives=true`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!res.ok) return fail(502, "Dosya Drive'dan alınamadı.");
      const out = await watermarkImage(await res.arrayBuffer(), file.mimeType);
      return new Response(new Uint8Array(out.body), {
        headers: {
          "Content-Type": out.mimeType,
          "Content-Disposition": "inline",
          "Cache-Control": PUBLIC_CACHE,
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    // Video kartının kapağı: Drive'ın ürettiği kare, filigranlı (videonun kendisi indirilmez).
    if (own && params.has("kapak")) {
      const meta = await fetch(`${DRIVE}/${file.id}?fields=thumbnailLink&supportsAllDrives=true`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const link = meta.ok ? ((await meta.json()) as { thumbnailLink?: string }).thumbnailLink : undefined;
      if (!link || !/^https:\/\/[a-z0-9.-]+\.googleusercontent\.com\//.test(link)) return fail(404, "Kapak yok.");
      const res = await fetch(link.replace(/=s\d+$/, "=s640"), { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      if (!res.ok) return fail(404, "Kapak yok.");
      const out = await watermarkImage(await res.arrayBuffer(), "image/jpeg");
      return new Response(new Uint8Array(out.body), {
        headers: { "Content-Type": out.mimeType, "Content-Disposition": "inline", "Cache-Control": PUBLIC_CACHE, "X-Content-Type-Options": "nosniff" },
      });
    }

    if (own && part !== null) {
      const start = Number(part) * PART;
      const res = await fetch(`${DRIVE}/${file.id}?alt=media&supportsAllDrives=true`, {
        headers: { Authorization: `Bearer ${token}`, Range: `bytes=${start}-${start + PART - 1}` },
        cache: "no-store",
      });
      const total = Number(res.headers.get("content-range")?.match(/\/(\d+)$/)?.[1]);
      if (res.status === 416) return fail(404, "Parça yok.");
      if (res.status !== 206 || !total) return fail(502, "Dosya Drive'dan alınamadı.");
      // Yarım kalan aktarım haftalarca önbellekte kalmasın: parça tamamlanmadan yanıt verilmez (4 MB, fonksiyon yanıt sınırının altında).
      const body = await res.arrayBuffer();
      if (body.byteLength !== Math.min(PART, total - start)) return fail(502, "Dosya Drive'dan eksik alındı.");
      return new Response(body, {
        headers: {
          "Content-Type": file.mimeType,
          "Content-Disposition": "inline",
          "Cache-Control": PUBLIC_CACHE,
          "X-Parca-Sayisi": String(Math.ceil(total / PART)),
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    const range = request.headers.get("range");
    const upstream = await fetch(`${DRIVE}/${file.id}?alt=media&supportsAllDrives=true`, {
      headers: { Authorization: `Bearer ${token}`, ...(range ? { Range: range } : {}) },
      cache: "no-store",
    });
    if (!upstream.ok && upstream.status !== 206) return fail(502, "Dosya Drive'dan alınamadı.");

    const headers = new Headers({
      "Content-Type": file.mimeType,
      // Girişli içerik paylaşılan önbelleğe (CDN) girmesin.
      "Cache-Control": own ? "public, max-age=3600, s-maxage=86400" : "private, max-age=3600",
      "Accept-Ranges": "bytes",
      "X-Content-Type-Options": "nosniff",
      ...(own ? { "Content-Disposition": "inline" } : {}),
    });
    for (const h of ["content-length", "content-range"]) {
      const v = upstream.headers.get(h);
      if (v) headers.set(h, v);
    }
    return new Response(upstream.body, { status: upstream.status, headers });
  } catch (e) {
    console.error("[soru-medya]", e);
    return fail(502, "Medya yüklenemedi.");
  }
}
