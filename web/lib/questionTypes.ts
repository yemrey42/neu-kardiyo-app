// İstemci ve sunucu tarafında ortak soru tipi (sunucuya özel kod içermez).

export const LETTERS = ["A", "B", "C", "D", "E"] as const;
export type Letter = (typeof LETTERS)[number];

export type QuestionKind = "text" | "photo" | "video";

export type QuestionMedia =
  | { type: "image"; src: string }
  /** direct: derlemede siteye konmuş statik kopya (yalnızca kendi vakalarımız); varsa önce o oynatılır. */
  | { type: "video"; src: string; direct?: string }
  | { type: "iframe"; src: string };

/** theory: SoruBankasi sekmesi · doppler: "doppler hemodinami" klasörü · neu: "Neu vakalar" klasörü · ekg: "EKG" klasörü */
export type QuestionSection = "theory" | "doppler" | "neu" | "ekg";

export type BankQuestion = {
  /** Sekme önekiyle benzersiz kimlik (M-12, F-3, V-1). */
  id: string;
  kind: QuestionKind;
  section?: QuestionSection;
  /** Tablodaki dosya adı (görselli sorularda). */
  mediaFile?: string;
  /** Tablodaki isteğe bağlı "Vaka" kolonu: aynı değeri taşıyan satırlar, dosyaları farklı olsa da tek vakadır. */
  caseKey?: string;
  category: string;
  text: string;
  /** Boş seçenekler çıkarılmış hali. */
  options: { letter: Letter; text: string }[];
  correct: Letter;
  explanation: string;
  source?: string;
  media?: QuestionMedia;
  /** Kalp atlasındaki yapılar (aorta, mitral, lv ...); yalnızca metin sorularında. */
  regions?: string[];
  /** Tablodaki İngilizce kolonlar (SoruEN, A_EN..E_EN, AciklamaEN, KategoriEN) doluysa sitenin /en sürümünde kullanılır. */
  en?: { text: string; options: { letter: Letter; text: string }[]; explanation: string; category?: string };
};

export type QuestionBankData = {
  questions: BankQuestion[];
  /** "google": tablodan okundu; "sample": bağlantı yok, örnek sorular. */
  origin: "google" | "sample";
  /** Yöneticiye yönelik kısa uyarılar (eksik sekme, hatalı satır vb.). */
  notes: string[];
};

/** NEÜ vakaları kart görünümü için. */
export type CaseMedia = { src: string; type: "image" | "video" | "auto"; direct?: string };

export type ClinicalCase = {
  id: string;
  title: string;
  category: string;
  history: string;
  question: string;
  answer: string;
  explanation: string;
  source?: string;
  media: CaseMedia[];
  options?: { letter: Letter; text: string }[];
  correct?: Letter;
  /** Aynı vakanın sonraki soruları. Görüntüsü öncekilerden farklıysa `media` dolu olur ve ancak o soru açılınca gösterilir. */
  followUps?: ClinicalCase[];
};

export function questionToCase(q: BankQuestion): ClinicalCase {
  const m = q.media;
  return {
    id: q.id,
    title: "",
    category: q.category,
    history: "",
    question: q.text,
    answer: "",
    explanation: q.explanation,
    source: q.source,
    media: m && m.type !== "iframe" ? [{ src: m.src, type: m.type, ...(m.type === "video" && m.direct ? { direct: m.direct } : {}) }] : [],
    options: q.options,
    correct: q.correct,
  };
}

/**
 * Aynı vakanın satırlarını tek kartta toplar: ilk satır ana soru, diğerleri tablo sırasıyla alt sorular.
 * Aynı vaka: "Vaka" kolonu aynı olan satırlar; kolon boşsa aynı medya dosyasını kullanan satırlar.
 */
export function questionsToCases(qs: BankQuestion[]): ClinicalCase[] {
  const out: ClinicalCase[] = [];
  const heads = new Map<string, ClinicalCase>();
  const norm = (s: string) => s.trim().toLocaleLowerCase("tr");
  for (const q of qs) {
    const file = norm(q.mediaFile || q.media?.src || "");
    const group = norm(q.caseKey || "");
    const key = group ? `vaka:${group}` : file && `dosya:${file}`;
    const head = key ? heads.get(key) : undefined;
    const c = questionToCase(q);
    if (head) {
      const known = new Set([head, ...(head.followUps ?? [])].flatMap((x) => x.media.map((m) => m.src)));
      (head.followUps ??= []).push({ ...c, media: c.media.filter((m) => !known.has(m.src)) });
    } else {
      out.push(c);
      if (key) heads.set(key, c);
    }
  }
  return out;
}
