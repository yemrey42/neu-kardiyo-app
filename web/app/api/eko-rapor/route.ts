import { currentUserEmail } from "@/lib/supabaseServer";
import { MAX_INPUT, ReportAiError, reportAiConfigured, scrubIdentifiers, standardizeReport, type ReportKind } from "@/lib/reportAssistant";

export const maxDuration = 120;

// Kullanıcı başına basit hız sınırı (sunucu örneği içinde): dakikada 6 istek.
const hits = new Map<string, number[]>();
function limited(user: string) {
  const now = Date.now();
  const recent = (hits.get(user) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(user, recent);
  return recent.length > 6;
}

const json = (status: number, body: unknown) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  const user = await currentUserEmail();
  if (!user) return json(401, { error: "Giriş gerekli." });
  if (!reportAiConfigured()) return json(503, { error: "Yapay zekâ servisi henüz tanımlanmadı." });
  if (limited(user)) return json(429, { error: "Çok sık istek gönderildi; bir dakika sonra tekrar deneyin." });

  let body: { kind?: string; text?: string; image?: string };
  try {
    body = await request.json();
  } catch {
    return json(400, { error: "Geçersiz istek." });
  }
  const kind: ReportKind = body.kind === "TEE" ? "TEE" : "TTE";
  const raw = String(body.text ?? "").trim();
  const image = typeof body.image === "string" && body.image ? body.image : undefined;
  if (image && (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(image) || image.length > 6_000_000))
    return json(400, { error: "Görsel okunamadı veya çok büyük." });
  if (!image && raw.length < 30) return json(400, { error: "Rapor metni çok kısa." });
  if (raw.length > MAX_INPUT) return json(400, { error: `Rapor metni en fazla ${MAX_INPUT} karakter olabilir.` });

  const { text, removed } = scrubIdentifiers(raw);
  try {
    const stream = await standardizeReport(kind, text, image);
    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Removed-Identifiers": String(removed),
      },
    });
  } catch (e) {
    console.error("[eko-rapor]", e);
    if (e instanceof ReportAiError) {
      const hint =
        e.status === 429
          ? "Ücretsiz kullanım sınırı doldu; biraz sonra tekrar deneyin."
          : e.status === 404
            ? "Model adı bulunamadı (REPORT_AI_MODEL)."
            : e.status === 400 || e.status === 401 || e.status === 403
              ? "API anahtarı veya ayarlar hatalı olabilir."
              : "Servis şu an yanıt vermiyor.";
      return json(502, { error: `${hint} (Servis yanıtı ${e.status}: ${e.detail})` });
    }
    const timeout = e instanceof Error && (e.name === "TimeoutError" || e.name === "AbortError");
    return json(502, {
      error: timeout ? "Yapay zekâ servisi zamanında yanıt vermedi; tekrar deneyin." : `Yapay zekâ servisine ulaşılamadı (${e instanceof Error ? e.message : "bilinmeyen hata"}).`,
    });
  }
}
