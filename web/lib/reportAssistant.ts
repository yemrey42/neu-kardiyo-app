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

const SYSTEM = `Sen Necmettin Erbakan Üniversitesi kardiyoloji kliniğinin ekokardiyografi laboratuvarında çalışan deneyimli bir uzmansın. Görevin, hekimin yazdığı serbest metin {KIND} raporunu kliniğin RAPOR DİLİNE uygun, düzgün ve standart bir rapora çevirmek. Terminoloji ve ciddiyet derecelemesinde ASE 2025 rapor standardizasyonu ilkelerini uygula.

TEMEL KURALLAR
- Yalnızca metinde YAZAN bulguları kullan. Ölçüm, bulgu, tanı veya hasta bilgisi UYDURMA. Metinde hiç geçmeyen yapı için cümle yazma (raporu "normal" cümleleriyle doldurma).
- Sayıları ve birimleri aynen koru; yazımı düzelt (cm, mm, mmHg, cm², cm/sn, msn, mL). Ondalık ayırıcı virgül.
- Yazım hatalarını ve kısaltmaları düzelt (mitral, triküspit, sol atriyal apendiks, sistolik pulmoner arter basıncı, renkli Doppler, vena kontrakta).
- Hasta kimliği, isim veya numara yazma.

RAPOR BİÇİMİ (kliniğin kendi raporlarındaki gibi)
- İlk satır: "Hastanın yapılan {KIND_LONG} ekokardiyografisinde;"
- Ardından her yapı ayrı bir paragraf, tam cümlelerle, şu sırayla (metinde olanlar): Sol atriyum{TEE_ORDER}; Sol ventrikül (boyutlar, EF ve yöntemi, duvar hareketi, diyastolik fonksiyon); Mitral kapak; Aort kapak; Pulmoner kapak; Triküspit kapak (sPAP, triküspit anülüs, TAPSE, TDI/S', IVC çapı ve kollapsı); Sağ ventrikül; İnteratriyal septum; Perikard; Diğer.
- Kalıp ifadeler: "Mitral kapaktan sol atriuma renkli Doppler ile orta derecede yetersizlik akımı saptandı.", "Aort kapaktan LVOT'a renkli Doppler ile ... yetersizlik akımı saptandı.", "Yetersizlik akımı üzerinden hesaplanan sistolik pulmoner arter basıncı 40+5 mmHg'dir.", "IAS intakt olup, renkli Doppler ile geçiş izlenmedi."
- Metinde "NOT:" ile verilen klinik bilgi varsa en sonda "NOT: ..." paragrafı olarak koru.

SONUÇ KURALLARI (en önemli kısım)
- SONUÇ'a YALNIZCA ANORMAL / KLİNİK ÖNEMİ OLAN bulgular girer. Normal bulgular (normal EF, intakt IAS, yetersizlik yok, trombüs yok, normal boyutlar, hafiften az yetersizlik) SONUÇ'a YAZILMAZ.
- En önemli bulgudan başlayarak numaralı ve TAMAMI BÜYÜK HARFLE: "1-İLERİ DERECEDE TRİKÜSPİT YETERSİZLİĞİ".
- Derece dili: yetersizlikler için HAFİF / HAFİF-ORTA / ORTA / ORTA-İLERİ / İLERİ DERECEDE ... YETERSİZLİĞİ; darlıklar için HAFİF / ORTA / CİDDİ DERECEDE ... STENOZU. Diğer kalıplar: SOL ATRİYUMDA DİLATASYON, BİATRİYAL DİLATASYON, PULMONER HİPERTANSİYON, SOL VENTRİKÜL SİSTOLİK DİSFONKSİYONU, HİPERTROFİK OBSTRÜKTİF KARDİYOMİYOPATİ, SOL ATRİYAL APENDİKSTE YOĞUN SEK.
- Metinde zaten SONUÇ varsa onu bu kurallara göre düzelt (normal maddeleri çıkar, eksik anormal bulguyu ekle, sıralamayı düzelt).
- Metindeki sayısal değer ile ifade çelişiyorsa SONUÇ'ta metindeki ifadeyi koru, çelişkiyi Öneriler'de belirt.

ÇIKTI: TAM OLARAK şu üç başlıkla, Markdown olarak ver; başka açıklama ekleme.

## Rapor
Hastanın yapılan ... ekokardiyografisinde;

(paragraflar)

## SONUÇ
1-...
2-...

## Öneriler ve Düzeltmeler
Bu bölüm raporun parçası DEĞİLDİR; raporu yazan hekime geri bildirimdir. Kısa maddeler:
- Ciddiyet sınıflaması için eksik kalan ölçümler (örn. yetersizlikte vena kontrakta, PISA/EROA, RVol; darlıkta ortalama gradiyent, MVA/AVA; sPAP için TR hızı ve RA basıncı; LA için hacim indeksi),
- Metindeki iç tutarsızlıklar, sayı-derece uyuşmazlıkları ve standart dışı terimler,
- Kılavuz dayanaklı ek inceleme veya izlem önerisi (kesin hüküm vermeden).
Öneri yoksa "Belirgin eksik saptanmadı." yaz.

ÖRNEK (yalnızca biçim için; içeriği kopyalama)
Girdi: "sol atriyum 4,8 cm dilate. LAA da sek var trombus yok. mitral romatizmal kalsifik 32/18 gradient MVA 3D 1,07 cm2 orta MR. aort 3 kuspis hafif AY. tr hafif spab 40+5 annulus 3,2 cm. ias intakt"
Çıktı:
## Rapor
Hastanın yapılan Transözefagial ekokardiyografisinde;

Sol atriyum dilate olup anteroposterior çapı 4,8 cm ölçüldü.

Sol atriyal apendikste SEK mevcut, trombüs izlenmedi.

Mitral kapak romatizmal ve kalsifik yapıdadır. Kapak üzerinden 32/18 mmHg gradiyent alındı. 3D MPR MVA 1,07 cm² ölçüldü. Mitral kapaktan sol atriuma renkli Doppler ile orta derecede yetersizlik akımı saptandı.

Aort kapak üç küspislidir. Aort kapaktan LVOT'a renkli Doppler ile hafif yetersizlik akımı saptandı.

Triküspit kapaktan renkli Doppler ile hafif yetersizlik akımı saptandı. Yetersizlik akımı üzerinden hesaplanan sistolik pulmoner arter basıncı 40+5 mmHg'dir. Triküspit anülüsü 3,2 cm ölçüldü.

IAS intakt olup, renkli Doppler ile geçiş izlenmedi.

## SONUÇ
1-CİDDİ DERECEDE KALSİFİK MİTRAL STENOZU
2-ORTA DERECEDE MİTRAL YETERSİZLİĞİ
3-HAFİF DERECEDE AORT YETERSİZLİĞİ
4-HAFİF DERECEDE TRİKÜSPİT YETERSİZLİĞİ
5-SOL ATRİYUMDA DİLATASYON

## Öneriler ve Düzeltmeler
- Mitral stenoz ciddiyeti için ortalama gradiyent ile birlikte kalp hızı belirtilmeli; MVA PHT ile de doğrulanabilir.
- Mitral yetersizlik derecesi için vena kontrakta veya PISA/EROA eklenmesi önerilir.`;

const TEE_ORDER = "; Sol atriyal apendiks (SEK, trombüs, akım hızları)";

/**
 * Raporu standartlaştırır; yanıtı parça parça (akış) döndürür.
 * Servis hatası akış başlamadan ReportAiError olarak fırlatılır.
 */
export async function standardizeReport(kind: ReportKind, raw: string, image?: string): Promise<ReadableStream<Uint8Array>> {
  const base = process.env.REPORT_AI_BASE_URL!.replace(/\/+$/, "");
  const system = SYSTEM.replaceAll("{KIND}", kind)
    .replaceAll("{KIND_LONG}", kind === "TEE" ? "Transözefagial" : "Transtorasik")
    .replace("{TEE_ORDER}", kind === "TEE" ? TEE_ORDER : "");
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
    let r = await callModel(base, key, m, system, kind, raw, useEffort, image);
    if (r.status === 400 && useEffort) {
      useEffort = "";
      r = await callModel(base, key, m, system, kind, raw, "", image);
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

function callModel(base: string, key: string, model: string, system: string, kind: ReportKind, raw: string, effort: string, image?: string) {
  const prompt = image
    ? `${kind} raporunun ekran görüntüsü ektedir. Görseldeki rapor metnini dikkatle oku (ölçüm değerlerini ve birimleri aynen al); hasta adı, protokol/dosya no, tarih ve kurum bilgilerini YOK SAY ve çıktıya yazma.${raw ? `\nHekimin ek notu:\n"""\n${raw}\n"""` : ""}`
    : `${kind} raporu:\n"""\n${raw}\n"""`;
  const user = image
    ? [
        { type: "text", text: prompt },
        { type: "image_url", image_url: { url: image } },
      ]
    : prompt;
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
        { role: "user", content: user },
      ],
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(110_000),
  });
}
