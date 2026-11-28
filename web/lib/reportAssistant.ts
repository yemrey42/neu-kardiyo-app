import "server-only";

// TTE/TEE rapor asistanı: serbest metin eko raporunu yapay zekâ API'siyle standart biçime çevirir.
// Sağlayıcıdan bağımsızdır: OpenAI uyumlu "chat/completions" uç noktası sunan her servis çalışır
// (Google Gemini, Groq, OpenRouter, Mistral ...). Hangi servis kullanılacağı yalnızca ortam değişkenleriyle seçilir:
//   REPORT_AI_BASE_URL  örn. https://generativelanguage.googleapis.com/v1beta/openai
//   REPORT_AI_API_KEY   servisin API anahtarı (yalnızca sunucuda; tarayıcıya gitmez)
//   REPORT_AI_MODEL     örn. gemini-flash-latest (boş bırakılabilir; emekli model 404 verirse otomatik seçilir)

export type ReportKind = "TTE" | "TEE";

/** Servisin döndürdüğü hata (durum kodu ve kısa açıklama; anahtar içermez). */
export class ReportAiError extends Error {
  constructor(
    public status: number,
    public detail: string,
  ) {
    super(`Yapay zekâ servisi ${status}: ${detail}`);
  }
}
export const MAX_INPUT = 12000;

export function reportAiConfigured() {
  return !!(process.env.REPORT_AI_BASE_URL && process.env.REPORT_AI_API_KEY);
}

// Model adı servis tarafında emekliye ayrılırsa (404) servisin model listesinden en uygun "flash"
// modeli seçilir ve bir süre hatırlanır. REPORT_AI_MODEL boşsa da aynı şekilde seçilir.
let resolvedModel: { name: string; at: number } | null = null;

async function rankModels(base: string, key: string): Promise<string[]> {
  const res = await fetch(`${base}/models`, { headers: { Authorization: `Bearer ${key}` }, cache: "no-store" }).catch(() => null);
  if (!res?.ok) return [];
  const data = (await res.json()) as { data?: { id?: string }[] };
  const ids = (data.data ?? []).map((m) => String(m.id ?? "").replace(/^models\//, "")).filter(Boolean);
  const usable = ids.filter((id) => /flash/i.test(id) && !/image|tts|audio|live|embed|think|exp/i.test(id));
  const version = (id: string) => parseFloat(id.match(/(\d+(?:\.\d+)?)/)?.[1] ?? "0");
  // Sıra: takma ad (latest) > kararlı flash (yeni sürüm önce) > önizleme flash > flash-lite.
  const score = (id: string) => (/latest/.test(id) ? 0 : 1) + (/preview/.test(id) ? 2 : 0) + (/lite/.test(id) ? 4 : 0);
  return usable.sort((a, b) => score(a) - score(b) || version(b) - version(a) || a.length - b.length);
}

async function pickModel(base: string, key: string): Promise<string | null> {
  return (await rankModels(base, key))[0] ?? null;
}

/** Yapıştırılan metinden kimlik bilgisi olabilecek kalıpları çıkarır (yapay zekâya gitmeden önce). */
export function scrubIdentifiers(text: string): { text: string; removed: number } {
  let removed = 0;
  const rep = (re: RegExp, label: string) => {
    text = text.replace(re, (_m, g1?: string) => {
      removed++;
      return label.replace("$1", typeof g1 === "string" ? g1 : "");
    });
  };
  // Ad/soyad, TC, protokol vb. etiketli satırlar: etiketten sonrasını sil.
  rep(
    /^(\s*(?:hasta\s*(?:ad[ıi]|ismi)|ad[ıi]?\s*soyad[ıi]?|ad\s*-\s*soyad|isim|t\.?\s*c\.?(?:\s*kimlik)?(?:\s*no)?|kimlik\s*no|protokol\s*(?:no)?|dosya\s*(?:no)?|hasta\s*no|barkod|telefon|tel|adres|doğum\s*tarihi|d\.?\s*tarihi)\s*[:：]).*$/gim,
    "$1 [silindi]",
  );
  rep(/\b[1-9]\d{10}\b/g, "[kimlik no silindi]"); // TC kimlik no (11 hane)
  rep(/(?:\+?90[\s-]?)?\(?0?5\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}\b/g, "[telefon silindi]");
  rep(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[e-posta silindi]");
  return { text, removed };
}

const SYSTEM = `Sen deneyimli bir ekokardiyografi uzmanısın ve Türkçe yazıyorsun. Görevin, kliniğin serbest metin {KIND} raporunu ASE 2025 "Guidelines for the Standardization of Adult Echocardiography Reporting" ilkelerine uygun, standart ve kısa bir rapora çevirmek.

Kurallar:
- Yalnızca metinde YAZAN bulguları kullan. Ölçüm, bulgu veya hasta bilgisi uydurma. Metinde olmayan yapı için "değerlendirilmedi / raporda belirtilmemiş" yaz.
- Sayıları ve birimleri aynen koru; birimleri standart yaz (cm, mm, mL/m², m/s, mmHg, cm²).
- Ciddiyet için standart terimleri kullan: normal, hafif, hafif-orta, orta, orta-ciddi, ciddi.
- Kısaltmaları ilk geçtiği yerde açmana gerek yok ama yalnızca standart kısaltma kullan (LV, RV, LA, RA, EF, GLS, TAPSE, LVOT, AVA, MR, TR, AR, PR, sPAP, IVC).
- Hasta kimliği, isim veya numara yazma.

Çıktıyı TAM OLARAK şu üç başlıkla, Markdown olarak ver:

## Standart Rapor
Yapı yapı, her biri ayrı madde: Teknik/görüntü kalitesi; Sol ventrikül (boyut, duvar kalınlığı, sistolik fonksiyon, bölgesel duvar hareketi); Diyastolik fonksiyon ve dolum basınçları; Sağ ventrikül; Atriyumlar{TEE_EXTRA}; Aort kapağı; Mitral kapak; Triküspit kapak; Pulmoner kapak; Aort; Perikard; Pulmoner basınç ve IVC; Diğer.

## Sonuç
Klinik olarak en önemli bulgudan başlayarak numaralı, kısa ifadeler (en fazla 6 madde). Önceki çalışmayla karşılaştırma metinde varsa ekle.

## Öneriler ve Düzeltmeler
Bu bölüm raporun parçası DEĞİLDİR; raporu yazan hekime geri bildirimdir. Madde madde:
- Eksik ölçümler veya değerlendirilmesi gereken parametreler (örn. ciddiyet sınıflaması için gereken ek Doppler ölçümleri),
- Metindeki iç tutarsızlıklar (örn. sayı ile ifade uyuşmazlığı) ve standart dışı terimler,
- Klinik olarak düşünülebilecek ek inceleme veya izlem önerisi (kılavuz dayanaklı, kesin hüküm vermeden).
Öneri yoksa "Belirgin eksik saptanmadı." yaz.`;

const TEE_EXTRA = "; Sol atriyal apendiks (trombüs, akım hızları); Interatriyal septum (PFO/ASD, kabarcık testi)";

/**
 * Raporu standartlaştırır; yanıtı parça parça (akış) döndürür.
 * Servis hatası akış başlamadan ReportAiError olarak fırlatılır.
 */
export async function standardizeReport(kind: ReportKind, raw: string): Promise<ReadableStream<Uint8Array>> {
  const base = process.env.REPORT_AI_BASE_URL!.replace(/\/+$/, "");
  const system = SYSTEM.replace("{KIND}", kind).replace("{TEE_EXTRA}", kind === "TEE" ? TEE_EXTRA : "");
  const key = process.env.REPORT_AI_API_KEY!;
  const configured = process.env.REPORT_AI_MODEL?.trim() || "";
  let model = resolvedModel && Date.now() - resolvedModel.at < 6 * 3600_000 ? resolvedModel.name : configured;
  if (!model) {
    model = (await pickModel(base, key)) ?? "";
    if (!model) throw new ReportAiError(404, "Kullanılabilir model bulunamadı.");
    resolvedModel = { name: model, at: Date.now() };
  }
  // Gemini'nin "düşünme" süresini kısalt (yanıt hızı için); desteklemeyen servis 400 verirse parametresiz tekrar dene.
  const effort = process.env.REPORT_AI_REASONING ?? (base.includes("googleapis.com") ? "low" : "");
  let useEffort = effort;
  const attempt = async (m: string) => {
    let r = await callModel(base, key, m, system, kind, raw, useEffort);
    if (r.status === 400 && useEffort) {
      useEffort = "";
      r = await callModel(base, key, m, system, kind, raw, "");
    }
    return r;
  };
  let res = await attempt(model);
  // Model kapalıysa (404) veya yoğun/kotası dolmuşsa (429, 500, 503) listeden sıradaki modele geç (en fazla 3 deneme).
  const firstStatus = res.status;
  if ([404, 429, 500, 503].includes(firstStatus)) {
    const tried = new Set([model]);
    for (const alt of await rankModels(base, key)) {
      if (tried.size >= 4) break;
      if (tried.has(alt)) continue;
      tried.add(alt);
      res = await attempt(alt);
      if (res.ok) {
        // Kapalı modelin yerine kalıcı olarak geç; yoğunlukta yalnızca 10 dk.
        resolvedModel = { name: alt, at: Date.now() - (firstStatus === 404 ? 0 : 6 * 3600_000 - 10 * 60_000) };
        break;
      }
      if (![404, 429, 500, 503].includes(res.status)) break;
    }
  }
  if (!res.ok || !res.body) {
    const body = await res.text().catch(() => "");
    let detail = body;
    try {
      const j = JSON.parse(body);
      const e = Array.isArray(j) ? j[0]?.error : j?.error;
      detail = e?.message ?? body;
    } catch {}
    throw new ReportAiError(res.status, String(detail).replace(/AIza[\w-]{20,}/g, "[anahtar]").slice(0, 300));
  }
  return sseToText(res.body);
}

/** OpenAI uyumlu SSE akışını ("data: {...}") düz metin parçalarına çevirir. */
function sseToText(body: ReadableStream<Uint8Array>): ReadableStream<Uint8Array> {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";
  return body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        buffer += decoder.decode(chunk, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          const m = line.match(/^data:\s*(.*)$/);
          if (!m || m[1] === "[DONE]") continue;
          try {
            const delta = JSON.parse(m[1])?.choices?.[0]?.delta?.content;
            if (typeof delta === "string" && delta) controller.enqueue(encoder.encode(delta));
          } catch {}
        }
      },
    }),
  );
}

function callModel(base: string, key: string, model: string, system: string, kind: ReportKind, raw: string, effort: string) {
  return fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      stream: true,
      ...(effort ? { reasoning_effort: effort } : {}),
      messages: [
        { role: "system", content: system },
        { role: "user", content: `${kind} raporu:\n"""\n${raw}\n"""` },
      ],
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(110_000),
  });
}
