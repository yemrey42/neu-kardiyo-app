import { currentUserEmail } from "@/lib/supabaseServer";
import { MODUL_DOSYALARI, modulAnahtari, modulDosyasi } from "@/lib/gizliModul";

// Genetik KMP modülünün dosyaları: ?d=tr (varsayılan), ?d=en, ?d=gorseller. Yalnızca giriş yapan ekibe.

const fail = (status: number, msg: string) =>
  new Response(msg, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });

const CHUNK = 256 * 1024;

export async function GET(request: Request) {
  const d = new URL(request.url).searchParams.get("d") ?? "tr";
  if (!Object.hasOwn(MODUL_DOSYALARI, d)) return fail(404, "Dosya bulunamadı.");
  const { file, type } = MODUL_DOSYALARI[d as keyof typeof MODUL_DOSYALARI];
  try {
    // Girişten önce bakılır: yayın sonrası anahtar sorunu girişsiz de 503 olarak görülebilsin (içerik sızmaz).
    await modulAnahtari();
  } catch (e) {
    console.error("[genetik-kmp]", e);
    return fail(503, "Modül şu an açılamıyor.");
  }
  if (!(await currentUserEmail())) {
    // Adres doğrudan sekmede açıldıysa giriş sayfasına götür.
    if (request.headers.get("sec-fetch-dest") === "document")
      return new Response(null, { status: 307, headers: { Location: `${d === "en" ? "/en" : ""}/eko-odasi/genetik-kmp`, "Cache-Control": "no-store" } });
    return fail(401, "Giriş gerekli.");
  }
  // Sıkıştırmayı sunucu/CDN yapar; elle verilen Content-Encoding başlığı yolda düşebiliyor.
  const body = await modulDosyasi(file);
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
      "Cache-Control": d === "gorseller" ? "private, max-age=3600" : "private, no-cache",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
    },
  });
}
