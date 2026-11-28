import { currentUserEmail } from "@/lib/supabaseServer";
import { MAX_INPUT, reportAiConfigured, scrubIdentifiers, standardizeReport, type ReportKind } from "@/lib/reportAssistant";

export const maxDuration = 60;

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

  let body: { kind?: string; text?: string };
  try {
    body = await request.json();
  } catch {
    return json(400, { error: "Geçersiz istek." });
  }
  const kind: ReportKind = body.kind === "TEE" ? "TEE" : "TTE";
  const raw = String(body.text ?? "").trim();
  if (raw.length < 30) return json(400, { error: "Rapor metni çok kısa." });
  if (raw.length > MAX_INPUT) return json(400, { error: `Rapor metni en fazla ${MAX_INPUT} karakter olabilir.` });

  const { text, removed } = scrubIdentifiers(raw);
  try {
    const result = await standardizeReport(kind, text);
    return json(200, { result, removed });
  } catch (e) {
    console.error("[eko-rapor]", e);
    return json(502, { error: "Yapay zekâ servisine ulaşılamadı. Biraz sonra tekrar deneyin." });
  }
}
