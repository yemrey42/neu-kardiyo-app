// Diyastolik fonksiyon / sol ventrikül dolum basıncı (LAP) değerlendirmesi.
// Kaynak: Nagueh SF ve ark. Recommendations for the Evaluation of LV Diastolic Function by Echocardiography and
// for HFpEF Diagnosis: An Update From the ASE. J Am Soc Echocardiogr 2025;38(7):537-569 (doi 10.1016/j.echo.2025.03.011).
//  - Sinüs ritmi: Şekil 3 (LVEF'ten bağımsız tek algoritma): azalmış e', artmış E/e', artmış TR/PASP;
//    gerekirse ek değişkenler (PV S/D ≤ 0,67, LARS ≤ %18, LAVI > 34, IVRT ≤ 70) ve destekleyici yöntemler (Ar – A > 30 ms).
//  - Atriyal fibrilasyon: Tablo 7.
// Eğitim amaçlıdır; klinik kararın yerine geçmez.

export type Rhythm = "sinus" | "af";

export type Inputs = {
  rhythm: Rhythm;
  age?: number;
  E?: number; // cm/s
  A?: number; // cm/s (sinüs)
  septalE?: number; // e' septal, cm/s
  lateralE?: number; // e' lateral, cm/s
  trVmax?: number; // m/s
  lavi?: number; // mL/m²
  dt?: number; // ms
  ivrt?: number; // ms
  lars?: number; // % (LA rezervuar strain)
  pvSD?: number; // pulmoner ven S/D oranı
  arA?: number; // Ar - A süresi, ms
};

export type Light = "abnormal" | "normal" | "missing";
export type Criterion = { id: string; label: string; detail: string; value?: string; state: Light };

export type LapStatus = "normal" | "elevated" | "indeterminate";

export type Result = {
  lap: LapStatus;
  grade?: "I" | "II" | "III" | "II–III";
  headline: string;
  explanation: string[];
  /** Ana üç belirteç (sinüs) ya da AF kriterleri */
  criteria: Criterion[];
  /** Ek değişkenler ve destekleyici yöntem */
  tieBreakers: Criterion[];
  nextSteps: string[];
  /** Normal diyastolik fonksiyon */
  normalFunction?: boolean;
};

const has = (v: number | undefined): v is number => typeof v === "number" && Number.isFinite(v) && v > 0;
const num = (v: number | undefined): v is number => typeof v === "number" && Number.isFinite(v);
const fmt = (v: number, d = 1) => String(Number(v.toFixed(d))).replace(".", ",");

export function averageE(i: Inputs) {
  if (has(i.septalE) && has(i.lateralE)) return (i.septalE + i.lateralE) / 2;
  return has(i.septalE) ? i.septalE : has(i.lateralE) ? i.lateralE : undefined;
}

/** E/e' — iki e' varsa ortalama (≥ 14); tek varsa septal ≥ 15, lateral ≥ 13 (ASE 2025) */
export function eOverE(i: Inputs): { value?: number; kind: "average" | "septal" | "lateral" | "none"; cutoff: number } {
  if (!has(i.E)) return { kind: "none", cutoff: 14 };
  if (has(i.septalE) && has(i.lateralE)) return { value: i.E / ((i.septalE + i.lateralE) / 2), kind: "average", cutoff: 14 };
  if (has(i.septalE)) return { value: i.E / i.septalE, kind: "septal", cutoff: 15 };
  if (has(i.lateralE)) return { value: i.E / i.lateralE, kind: "lateral", cutoff: 13 };
  return { kind: "none", cutoff: 14 };
}

/** Azalmış e' eşikleri. Yaş girilmişse ASE 2025 Tablo 6 yaşa göre alt sınırları, yoksa Şekil 3 eşikleri. */
function eprimeLimits(age?: number): { sep: number; lat: number; avg: number; strict: boolean; label: string } {
  if (has(age) && age < 40) return { sep: 7, lat: 10, avg: 9, strict: true, label: "20–39 yaş" };
  if (has(age) && age <= 65) return { sep: 6, lat: 8, avg: 7, strict: true, label: "40–65 yaş" };
  return { sep: 6, lat: 7, avg: 6.5, strict: false, label: has(age) ? "> 65 yaş" : "" };
}

export function estimatedSPAP(trVmax?: number, rap = 5) {
  return has(trVmax) ? 4 * trVmax * trVmax + rap : undefined;
}

function crit(id: string, label: string, detail: string, test: boolean | undefined, value?: string): Criterion {
  return { id, label, detail, value, state: test === undefined ? "missing" : test ? "abnormal" : "normal" };
}

function eprimeCriterion(i: Inputs): Criterion {
  const L = eprimeLimits(i.age);
  const op = L.strict ? "<" : "≤";
  const low = (v: number, lim: number) => (L.strict ? v < lim : v <= lim);
  const suffix = L.label ? ` (${L.label})` : "";
  if (has(i.septalE) && has(i.lateralE)) {
    const avg = (i.septalE + i.lateralE) / 2;
    return crit("eprime", "Azalmış e'", `ortalama ${op} ${fmt(L.avg)} cm/s${suffix}`, low(avg, L.avg), `ort ${fmt(avg)} cm/s`);
  }
  if (has(i.septalE)) return crit("eprime", "Azalmış e'", `septal ${op} ${fmt(L.sep)} cm/s${suffix}`, low(i.septalE, L.sep), `sep ${fmt(i.septalE)} cm/s`);
  if (has(i.lateralE)) return crit("eprime", "Azalmış e'", `lateral ${op} ${fmt(L.lat)} cm/s${suffix}`, low(i.lateralE, L.lat), `lat ${fmt(i.lateralE)} cm/s`);
  return crit("eprime", "Azalmış e'", `septal ${op} ${fmt(L.sep)}, lateral ${op} ${fmt(L.lat)} ya da ortalama ${op} ${fmt(L.avg)} cm/s${suffix}`, undefined);
}

function eeCriterion(i: Inputs): Criterion {
  const ee = eOverE(i);
  const name = ee.kind === "septal" ? "Artmış E/e' septal" : ee.kind === "lateral" ? "Artmış E/e' lateral" : "Artmış ortalama E/e'";
  const detail = ee.kind === "none" ? "ortalama ≥ 14 (septal ≥ 15, lateral ≥ 13)" : `≥ ${ee.cutoff}`;
  return crit("ee", name, detail, ee.value === undefined ? undefined : ee.value >= ee.cutoff, ee.value !== undefined ? fmt(ee.value) : undefined);
}

const trCriterion = (i: Inputs) =>
  crit("tr", "Artmış TR hızı", "≥ 2,8 m/s (ya da PASP ≥ 35 mmHg)", has(i.trVmax) ? i.trVmax >= 2.8 : undefined, has(i.trVmax) ? `${fmt(i.trVmax, 2)} m/s` : undefined);

function additionalFor(i: Inputs): Criterion[] {
  return [
    crit("pv", "Pulmoner ven S/D", "≤ 0,67", has(i.pvSD) ? i.pvSD <= 0.67 : undefined, has(i.pvSD) ? fmt(i.pvSD, 2) : undefined),
    crit("lars", "LA rezervuar strain (LARS)", "≤ %18", has(i.lars) ? i.lars <= 18 : undefined, has(i.lars) ? `%${fmt(i.lars, 0)}` : undefined),
    crit("lavi", "LAVI", "> 34 mL/m²", has(i.lavi) ? i.lavi > 34 : undefined, has(i.lavi) ? `${fmt(i.lavi, 0)} mL/m²` : undefined),
    crit("ivrt", "IVRT", "≤ 70 ms", has(i.ivrt) ? i.ivrt <= 70 : undefined, has(i.ivrt) ? `${fmt(i.ivrt, 0)} ms` : undefined),
    crit("arA", "Ar – A süresi (destekleyici)", "> 30 ms", num(i.arA) ? i.arA > 30 : undefined, num(i.arA) ? `${fmt(i.arA, 0)} ms` : undefined),
  ];
}

const NEXT = {
  measure: "Ölçülmeyen ana belirteci tamamlayın: iyi zarflı TR sinyali ve septal + lateral e' en çok bilgi verenlerdir.",
  extra: "Ek değişkenlerden en az birini ölçün: LARS (≤ %18), pulmoner ven S/D (≤ 0,67), LAVI (> 34 mL/m²) ya da IVRT (≤ 70 ms).",
  support: "Hâlâ karar verilemiyorsa: Ar – A > 30 ms, mitral L dalgası ≥ 50 cm/s, Valsalva ile E/A'da ≥ %50 azalma ya da PR diyastol sonu hızı ≥ 2 m/s yüksek LAP lehinedir.",
  stress:
    "Efor ile semptomu olan, istirahatte Evre I ya da belirsiz hastada diyastolik stres ekosu: ortalama E/e' ≥ 14 (septal ≥ 15) ve TR > 3,2 m/s ise dolum basıncı artmış (dobutamin önerilmez).",
};

export function evaluate(i: Inputs): Result {
  return i.rhythm === "af" ? evaluateAF(i) : evaluateSinus(i);
}

function gradeFromEA(ea: number | undefined): { grade: Result["grade"]; text: string } {
  if (ea === undefined) return { grade: "II–III", text: "A ölçülmediği için Evre II ile III ayrılamıyor (E/A < 2 → Evre II, ≥ 2 → Evre III)." };
  return ea >= 2
    ? { grade: "III", text: `E/A ${fmt(ea, 2)} (≥ 2): Evre III, belirgin LAP artışı.` }
    : { grade: "II", text: `E/A ${fmt(ea, 2)} (< 2): Evre II, hafif-orta LAP artışı.` };
}

function evaluateSinus(i: Inputs): Result {
  const criteria = [eprimeCriterion(i), eeCriterion(i), trCriterion(i)];
  const tieBreakers = additionalFor(i);
  const [ep, ee, tr] = criteria;
  const ea = has(i.E) && has(i.A) ? i.E / i.A : undefined;
  const avail = criteria.filter((c) => c.state !== "missing");
  const ab = avail.filter((c) => c.state === "abnormal").length;

  if (avail.length === 0) {
    return {
      lap: "indeterminate",
      headline: "Ölçüm girin",
      explanation: ["Algoritma üç ana belirteçle başlar: e', E/e' ve TR hızı."],
      criteria,
      tieBreakers,
      nextSteps: [NEXT.measure],
    };
  }

  // Üç belirteç de ölçülmüş ve kesin sonuç veriyorsa
  if (avail.length === 3 && ab === 3) {
    const g = gradeFromEA(ea);
    return {
      lap: "elevated",
      grade: g.grade,
      headline: g.grade === "III" ? "Evre III – dolum basıncı belirgin yüksek" : g.grade === "II" ? "Evre II – dolum basıncı yüksek" : "Dolum basıncı yüksek (Evre II–III)",
      explanation: ["Üç ana belirtecin üçü de anormal: ortalama LAP yüksek.", g.text],
      criteria,
      tieBreakers,
      nextSteps: [],
    };
  }
  if (avail.length === 3 && ab === 0) {
    return {
      lap: "normal",
      normalFunction: true,
      headline: "Normal diyastolik fonksiyon",
      explanation: ["e', E/e' ve TR hızı normal: diyastolik fonksiyon ve LAP normal."],
      criteria,
      tieBreakers,
      nextSteps: [],
    };
  }
  const onlyEprime = ep.state === "abnormal" && ee.state === "normal" && tr.state === "normal";
  if (onlyEprime && ea !== undefined && ea <= 0.8) {
    return {
      lap: "normal",
      grade: "I",
      headline: "Evre I – gevşeme bozukluğu, dolum basıncı normal",
      explanation: [`Yalnızca e' azalmış, E/e' ve TR normal; E/A ${fmt(ea, 2)} (≤ 0,8): LAP normal.`],
      criteria,
      tieBreakers,
      nextSteps: [NEXT.stress],
    };
  }

  // Diğer tüm durumlar: ek değişkenler
  const lines: string[] = [];
  if (avail.length < 3) lines.push(`Üç ana belirteçten ${3 - avail.length} tanesi ölçülmedi; karar ek değişkenlerle verilir.`);
  else if (onlyEprime) lines.push(ea === undefined ? "Yalnızca e' azalmış, ancak A ölçülmedi: ek değişkenlere bakılır." : `Yalnızca e' azalmış, ancak E/A ${fmt(ea, 2)} (> 0,8): ek değişkenlere bakılır.`);
  else lines.push(`Üç ana belirteçten ${ab} tanesi anormal: ek değişkenlere bakılır.`);

  const main = tieBreakers.slice(0, 4).filter((c) => c.state !== "missing");
  const support = tieBreakers[4];
  let lap: LapStatus = "indeterminate";
  let used: Criterion[] = [];
  if (main.length) {
    used = main;
    lap = main.some((c) => c.state === "abnormal") ? "elevated" : "normal";
  } else if (support.state !== "missing") {
    used = [support];
    lap = support.state === "abnormal" ? "elevated" : "indeterminate";
  }

  let grade: Result["grade"];
  let headline = "Dolum basıncı belirsiz";
  if (lap === "elevated") {
    const pos = used.filter((c) => c.state === "abnormal").map((c) => c.label);
    lines.push(`Ek değişken anormal (${pos.join(", ")}): ortalama LAP yüksek.`);
    const g = gradeFromEA(ea);
    grade = g.grade;
    lines.push(g.text);
    headline = grade === "III" ? "Evre III – dolum basıncı belirgin yüksek" : grade === "II" ? "Evre II – dolum basıncı yüksek" : "Dolum basıncı yüksek (Evre II–III)";
  } else if (lap === "normal") {
    lines.push(`Ölçülen ek değişkenler (${used.map((c) => c.label).join(", ")}) eşik altında: LAP büyük olasılıkla normal.`);
    if (ep.state === "abnormal") {
      grade = "I";
      headline = "Evre I – dolum basıncı büyük olasılıkla normal";
    } else headline = "Dolum basıncı büyük olasılıkla normal";
  } else {
    lines.push(
      support.state === "normal"
        ? "Ar – A ≤ 30 ms tek başına LAP'ın normal olduğunu göstermez: belirsiz."
        : "Ek değişken ölçülmedi: karar verilemiyor. Raporda yalnızca ölçülen bulgular yazılır.",
    );
  }

  const nextSteps: string[] = [];
  if (lap === "indeterminate") {
    if (avail.length < 3) nextSteps.push(NEXT.measure);
    nextSteps.push(NEXT.extra, NEXT.support, NEXT.stress);
  } else if (lap === "normal") nextSteps.push(NEXT.stress);

  return { lap, grade, headline, explanation: lines, criteria, tieBreakers, nextSteps };
}

function evaluateAF(i: Inputs): Result {
  const ee =
    has(i.E) && has(i.septalE)
      ? crit("ees", "E/e' septal", "≥ 11", i.E / i.septalE >= 11, fmt(i.E / i.septalE))
      : crit("ees", "E/e' septal", "≥ 11", undefined);
  const criteria: Criterion[] = [
    ee,
    crit("tr", "TR hızı", "> 2,8 m/s", has(i.trVmax) ? i.trVmax > 2.8 : undefined, has(i.trVmax) ? `${fmt(i.trVmax, 2)} m/s` : undefined),
    crit("dt", "Deselerasyon zamanı (DT)", "< 160 ms (EF düşükse)", has(i.dt) ? i.dt < 160 : undefined, has(i.dt) ? `${fmt(i.dt, 0)} ms` : undefined),
    crit("ivrt", "IVRT", "≤ 65 ms", has(i.ivrt) ? i.ivrt <= 65 : undefined, has(i.ivrt) ? `${fmt(i.ivrt, 0)} ms` : undefined),
  ];
  const avail = criteria.filter((c) => c.state !== "missing");
  const ab = avail.filter((c) => c.state === "abnormal").length;
  let lap: LapStatus = "indeterminate";
  if (avail.length >= 2) lap = ab >= 2 ? "elevated" : ab === 0 || (avail.length >= 3 && ab === 1) ? "normal" : "indeterminate";

  return {
    lap,
    headline:
      lap === "elevated" ? "AF – dolum basıncı yüksek olası" : lap === "normal" ? "AF – dolum basıncı normal olası" : "AF – dolum basıncı belirsiz",
    explanation: [
      "AF'de sinüs algoritması uygulanmaz ve evreleme yapılmaz; LAVI, E/A ve LARS dolum basıncı için kullanılmaz.",
      "Ölçümler 5–10 atımın ortalaması ya da önceki iki RR aralığı benzer olan atım (indeks atım) üzerinden alınmalı.",
      avail.length < 2
        ? "En az iki parametre girin."
        : `${avail.length} parametreden ${ab} tanesi anormal${lap === "elevated" ? ": birden fazla anormal bulgu yüksek LAP lehine." : "."}`,
    ],
    criteria,
    tieBreakers: [],
    nextSteps:
      lap === "indeterminate"
        ? ["TR hızı ve E/e' septal en pratik iki parametredir; ikisini birlikte almaya çalışın.", "Ritim kontrolü sonrası tekrar değerlendirme daha güvenilirdir."]
        : [],
  };
}

export type Preset = { id: string; label: string; inputs: Inputs };

export const PRESETS: Preset[] = [
  { id: "normal", label: "Normal (45 yaş)", inputs: { rhythm: "sinus", age: 45, E: 75, A: 55, septalE: 9, lateralE: 13, trVmax: 2.2, lavi: 24, dt: 190 } },
  { id: "g1", label: "Evre I", inputs: { rhythm: "sinus", age: 68, E: 48, A: 80, septalE: 5, lateralE: 7, trVmax: 2.4, lavi: 30, dt: 260 } },
  { id: "g2", label: "Evre II", inputs: { rhythm: "sinus", age: 66, E: 90, A: 70, septalE: 5, lateralE: 6.5, trVmax: 3.0, lavi: 42, dt: 170, lars: 14 } },
  { id: "g3", label: "Evre III", inputs: { rhythm: "sinus", age: 60, E: 110, A: 40, septalE: 4, lateralE: 5.5, trVmax: 3.3, lavi: 52, dt: 130 } },
  { id: "ek", label: "Ek değişken gerekli", inputs: { rhythm: "sinus", age: 62, E: 85, A: 75, septalE: 5.5, lateralE: 7, trVmax: 2.5, lavi: 30, lars: 15 } },
  { id: "eksik", label: "Eksik ölçüm (TR yok)", inputs: { rhythm: "sinus", age: 70, E: 80, A: 85, septalE: 5, lateralE: 6.5, lavi: 38 } },
  { id: "af", label: "AF örneği", inputs: { rhythm: "af", age: 72, E: 105, septalE: 6, trVmax: 3.0, dt: 150, ivrt: 60 } },
];
