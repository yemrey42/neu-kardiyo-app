// Diyastolik fonksiyon / sol ventrikül dolum basıncı (LAP) değerlendirmesi.
// Kaynak: Nagueh SF ve ark. Recommendations for the Evaluation of LV Diastolic Function by Echocardiography and
// for HFpEF Diagnosis: An Update From the ASE. J Am Soc Echocardiogr 2025;38(7):537-569 (doi 10.1016/j.echo.2025.03.011).
//  - Sinüs ritmi: Şekil 3 (LVEF'ten bağımsız tek algoritma): azalmış e', artmış E/e', artmış TR/PASP;
//    gerekirse ek değişkenler (PV S/D ≤ 0,67, LARS ≤ %18, LAVI > 34, IVRT ≤ 70) ve destekleyici yöntemler (Ar – A > 30 ms).
//  - Atriyal fibrilasyon: Tablo 7.
// Eğitim amaçlıdır; klinik kararın yerine geçmez.

import { pick, type Lang } from "./i18n";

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

/** Dile göre metin ve sayı yazımı (Türkçede ondalık virgül, İngilizcede nokta). */
function yaz(lang: Lang) {
  const t = (tr: string, en: string) => pick(lang, tr, en);
  const fmt = (v: number, d = 1) => {
    const s = String(Number(v.toFixed(d)));
    return lang === "en" ? s : s.replace(".", ",");
  };
  return { t, fmt };
}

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
function eprimeLimits(lang: Lang, age?: number): { sep: number; lat: number; avg: number; strict: boolean; label: string } {
  const { t } = yaz(lang);
  if (has(age) && age < 40) return { sep: 7, lat: 10, avg: 9, strict: true, label: t("20–39 yaş", "age 20–39") };
  if (has(age) && age <= 65) return { sep: 6, lat: 8, avg: 7, strict: true, label: t("40–65 yaş", "age 40–65") };
  return { sep: 6, lat: 7, avg: 6.5, strict: false, label: has(age) ? t("> 65 yaş", "age > 65") : "" };
}

export function estimatedSPAP(trVmax?: number, rap = 5) {
  return has(trVmax) ? 4 * trVmax * trVmax + rap : undefined;
}

function crit(id: string, label: string, detail: string, test: boolean | undefined, value?: string): Criterion {
  return { id, label, detail, value, state: test === undefined ? "missing" : test ? "abnormal" : "normal" };
}

function eprimeCriterion(i: Inputs, lang: Lang): Criterion {
  const { t, fmt } = yaz(lang);
  const L = eprimeLimits(lang, i.age);
  const name = t("Azalmış e'", "Reduced e'");
  const op = L.strict ? "<" : "≤";
  const low = (v: number, lim: number) => (L.strict ? v < lim : v <= lim);
  const suffix = L.label ? ` (${L.label})` : "";
  if (has(i.septalE) && has(i.lateralE)) {
    const avg = (i.septalE + i.lateralE) / 2;
    return crit("eprime", name, `${t("ortalama", "average")} ${op} ${fmt(L.avg)} cm/s${suffix}`, low(avg, L.avg), `${t("ort", "avg")} ${fmt(avg)} cm/s`);
  }
  if (has(i.septalE)) return crit("eprime", name, `septal ${op} ${fmt(L.sep)} cm/s${suffix}`, low(i.septalE, L.sep), `sep ${fmt(i.septalE)} cm/s`);
  if (has(i.lateralE)) return crit("eprime", name, `lateral ${op} ${fmt(L.lat)} cm/s${suffix}`, low(i.lateralE, L.lat), `lat ${fmt(i.lateralE)} cm/s`);
  return crit("eprime", name, `septal ${op} ${fmt(L.sep)}, lateral ${op} ${fmt(L.lat)} ${t("ya da ortalama", "or average")} ${op} ${fmt(L.avg)} cm/s${suffix}`, undefined);
}

function eeCriterion(i: Inputs, lang: Lang): Criterion {
  const { t, fmt } = yaz(lang);
  const ee = eOverE(i);
  const name = ee.kind === "septal" ? t("Artmış E/e' septal", "Raised septal E/e'") : ee.kind === "lateral" ? t("Artmış E/e' lateral", "Raised lateral E/e'") : t("Artmış ortalama E/e'", "Raised average E/e'");
  const detail = ee.kind === "none" ? t("ortalama ≥ 14 (septal ≥ 15, lateral ≥ 13)", "average ≥ 14 (septal ≥ 15, lateral ≥ 13)") : `≥ ${ee.cutoff}`;
  return crit("ee", name, detail, ee.value === undefined ? undefined : ee.value >= ee.cutoff, ee.value !== undefined ? fmt(ee.value) : undefined);
}

function trCriterion(i: Inputs, lang: Lang): Criterion {
  const { t, fmt } = yaz(lang);
  return crit(
    "tr",
    t("Artmış TR hızı", "Raised TR velocity"),
    t("≥ 2,8 m/s (ya da PASP ≥ 35 mmHg)", "≥ 2.8 m/s (or PASP ≥ 35 mmHg)"),
    has(i.trVmax) ? i.trVmax >= 2.8 : undefined,
    has(i.trVmax) ? `${fmt(i.trVmax, 2)} m/s` : undefined,
  );
}

function additionalFor(i: Inputs, lang: Lang): Criterion[] {
  const { t, fmt } = yaz(lang);
  return [
    crit("pv", t("Pulmoner ven S/D", "Pulmonary vein S/D"), t("≤ 0,67", "≤ 0.67"), has(i.pvSD) ? i.pvSD <= 0.67 : undefined, has(i.pvSD) ? fmt(i.pvSD, 2) : undefined),
    crit("lars", t("LA rezervuar strain (LARS)", "LA reservoir strain (LARS)"), t("≤ %18", "≤ 18%"), has(i.lars) ? i.lars <= 18 : undefined, has(i.lars) ? t(`%${fmt(i.lars, 0)}`, `${fmt(i.lars, 0)}%`) : undefined),
    crit("lavi", "LAVI", "> 34 mL/m²", has(i.lavi) ? i.lavi > 34 : undefined, has(i.lavi) ? `${fmt(i.lavi, 0)} mL/m²` : undefined),
    crit("ivrt", "IVRT", "≤ 70 ms", has(i.ivrt) ? i.ivrt <= 70 : undefined, has(i.ivrt) ? `${fmt(i.ivrt, 0)} ms` : undefined),
    crit("arA", t("Ar – A süresi (destekleyici)", "Ar – A duration (supportive)"), "> 30 ms", num(i.arA) ? i.arA > 30 : undefined, num(i.arA) ? `${fmt(i.arA, 0)} ms` : undefined),
  ];
}

const next = (t: (tr: string, en: string) => string) => ({
  measure: t(
    "Ölçülmeyen ana belirteci tamamlayın: iyi zarflı TR sinyali ve septal + lateral e' en çok bilgi verenlerdir.",
    "Complete the main marker that was not measured: a TR signal with a good envelope and septal + lateral e' are the most informative.",
  ),
  extra: t(
    "Ek değişkenlerden en az birini ölçün: LARS (≤ %18), pulmoner ven S/D (≤ 0,67), LAVI (> 34 mL/m²) ya da IVRT (≤ 70 ms).",
    "Measure at least one additional variable: LARS (≤ 18%), pulmonary vein S/D (≤ 0.67), LAVI (> 34 mL/m²) or IVRT (≤ 70 ms).",
  ),
  support: t(
    "Hâlâ karar verilemiyorsa: Ar – A > 30 ms, mitral L dalgası ≥ 50 cm/s, Valsalva ile E/A'da ≥ %50 azalma ya da PR diyastol sonu hızı ≥ 2 m/s yüksek LAP lehinedir.",
    "If it is still undecided: Ar – A > 30 ms, a mitral L wave ≥ 50 cm/s, a ≥ 50% fall in E/A with Valsalva or a PR end-diastolic velocity ≥ 2 m/s favour raised LAP.",
  ),
  stress: t(
    "Efor ile semptomu olan, istirahatte Evre I ya da belirsiz hastada diyastolik stres ekosu: ortalama E/e' ≥ 14 (septal ≥ 15) ve TR > 3,2 m/s ise dolum basıncı artmış (dobutamin önerilmez).",
    "In a patient with exertional symptoms who is Grade I or indeterminate at rest, do a diastolic stress echo: average E/e' ≥ 14 (septal ≥ 15) with TR > 3.2 m/s means raised filling pressure (dobutamine is not recommended).",
  ),
});

export function evaluate(i: Inputs, lang: Lang = "tr"): Result {
  return i.rhythm === "af" ? evaluateAF(i, lang) : evaluateSinus(i, lang);
}

function gradeFromEA(ea: number | undefined, lang: Lang): { grade: Result["grade"]; text: string } {
  const { t, fmt } = yaz(lang);
  if (ea === undefined) return { grade: "II–III", text: t("A ölçülmediği için Evre II ile III ayrılamıyor (E/A < 2 → Evre II, ≥ 2 → Evre III).", "A was not measured, so Grade II and III cannot be separated (E/A < 2 → Grade II, ≥ 2 → Grade III).") };
  return ea >= 2
    ? { grade: "III", text: t(`E/A ${fmt(ea, 2)} (≥ 2): Evre III, belirgin LAP artışı.`, `E/A ${fmt(ea, 2)} (≥ 2): Grade III, markedly raised LAP.`) }
    : { grade: "II", text: t(`E/A ${fmt(ea, 2)} (< 2): Evre II, hafif-orta LAP artışı.`, `E/A ${fmt(ea, 2)} (< 2): Grade II, mildly to moderately raised LAP.`) };
}

function elevatedHeadline(grade: Result["grade"], lang: Lang) {
  const { t } = yaz(lang);
  if (grade === "III") return t("Evre III – dolum basıncı belirgin yüksek", "Grade III – markedly raised filling pressure");
  if (grade === "II") return t("Evre II – dolum basıncı yüksek", "Grade II – raised filling pressure");
  return t("Dolum basıncı yüksek (Evre II–III)", "Raised filling pressure (Grade II–III)");
}

function evaluateSinus(i: Inputs, lang: Lang): Result {
  const { t, fmt } = yaz(lang);
  const NEXT = next(t);
  const criteria = [eprimeCriterion(i, lang), eeCriterion(i, lang), trCriterion(i, lang)];
  const tieBreakers = additionalFor(i, lang);
  const [ep, ee, tr] = criteria;
  const ea = has(i.E) && has(i.A) ? i.E / i.A : undefined;
  const avail = criteria.filter((c) => c.state !== "missing");
  const ab = avail.filter((c) => c.state === "abnormal").length;

  if (avail.length === 0) {
    return {
      lap: "indeterminate",
      headline: t("Ölçüm girin", "Enter measurements"),
      explanation: [t("Algoritma üç ana belirteçle başlar: e', E/e' ve TR hızı.", "The algorithm starts with three main markers: e', E/e' and TR velocity.")],
      criteria,
      tieBreakers,
      nextSteps: [NEXT.measure],
    };
  }

  // Üç belirteç de ölçülmüş ve kesin sonuç veriyorsa
  if (avail.length === 3 && ab === 3) {
    const g = gradeFromEA(ea, lang);
    return {
      lap: "elevated",
      grade: g.grade,
      headline: elevatedHeadline(g.grade, lang),
      explanation: [t("Üç ana belirtecin üçü de anormal: ortalama LAP yüksek.", "All three main markers are abnormal: mean LAP is raised."), g.text],
      criteria,
      tieBreakers,
      nextSteps: [],
    };
  }
  if (avail.length === 3 && ab === 0) {
    return {
      lap: "normal",
      normalFunction: true,
      headline: t("Normal diyastolik fonksiyon", "Normal diastolic function"),
      explanation: [t("e', E/e' ve TR hızı normal: diyastolik fonksiyon ve LAP normal.", "e', E/e' and TR velocity are normal: diastolic function and LAP are normal.")],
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
      headline: t("Evre I – gevşeme bozukluğu, dolum basıncı normal", "Grade I – impaired relaxation, normal filling pressure"),
      explanation: [t(`Yalnızca e' azalmış, E/e' ve TR normal; E/A ${fmt(ea, 2)} (≤ 0,8): LAP normal.`, `Only e' is reduced, E/e' and TR are normal; E/A ${fmt(ea, 2)} (≤ 0.8): LAP is normal.`)],
      criteria,
      tieBreakers,
      nextSteps: [NEXT.stress],
    };
  }

  // Diğer tüm durumlar: ek değişkenler
  const lines: string[] = [];
  if (avail.length < 3) lines.push(t(`Üç ana belirteçten ${3 - avail.length} tanesi ölçülmedi; karar ek değişkenlerle verilir.`, `${3 - avail.length} of the three main markers not measured; the decision rests on the additional variables.`));
  else if (onlyEprime) lines.push(ea === undefined ? t("Yalnızca e' azalmış, ancak A ölçülmedi: ek değişkenlere bakılır.", "Only e' is reduced, but A was not measured: look at the additional variables.") : t(`Yalnızca e' azalmış, ancak E/A ${fmt(ea, 2)} (> 0,8): ek değişkenlere bakılır.`, `Only e' is reduced, but E/A is ${fmt(ea, 2)} (> 0.8): look at the additional variables.`));
  else lines.push(t(`Üç ana belirteçten ${ab} tanesi anormal: ek değişkenlere bakılır.`, `${ab} of the three main markers abnormal: look at the additional variables.`));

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
  let headline = t("Dolum basıncı belirsiz", "Filling pressure indeterminate");
  if (lap === "elevated") {
    const pos = used.filter((c) => c.state === "abnormal").map((c) => c.label);
    lines.push(t(`Ek değişken anormal (${pos.join(", ")}): ortalama LAP yüksek.`, `Additional variable abnormal (${pos.join(", ")}): mean LAP is raised.`));
    const g = gradeFromEA(ea, lang);
    grade = g.grade;
    lines.push(g.text);
    headline = elevatedHeadline(grade, lang);
  } else if (lap === "normal") {
    lines.push(t(`Ölçülen ek değişkenler (${used.map((c) => c.label).join(", ")}) eşik altında: LAP büyük olasılıkla normal.`, `The measured additional variables (${used.map((c) => c.label).join(", ")}) are not abnormal: LAP is probably normal.`));
    if (ep.state === "abnormal") {
      grade = "I";
      headline = t("Evre I – dolum basıncı büyük olasılıkla normal", "Grade I – filling pressure probably normal");
    } else headline = t("Dolum basıncı büyük olasılıkla normal", "Filling pressure probably normal");
  } else {
    lines.push(
      support.state === "normal"
        ? t("Ar – A ≤ 30 ms tek başına LAP'ın normal olduğunu göstermez: belirsiz.", "Ar – A ≤ 30 ms alone does not show that LAP is normal: indeterminate.")
        : t("Ek değişken ölçülmedi: karar verilemiyor. Raporda yalnızca ölçülen bulgular yazılır.", "No additional variable was measured: no decision can be made. Report only the measured findings."),
    );
  }

  const nextSteps: string[] = [];
  if (lap === "indeterminate") {
    if (avail.length < 3) nextSteps.push(NEXT.measure);
    nextSteps.push(NEXT.extra, NEXT.support, NEXT.stress);
  } else if (lap === "normal") nextSteps.push(NEXT.stress);

  return { lap, grade, headline, explanation: lines, criteria, tieBreakers, nextSteps };
}

function evaluateAF(i: Inputs, lang: Lang): Result {
  const { t, fmt } = yaz(lang);
  const ee =
    has(i.E) && has(i.septalE)
      ? crit("ees", t("E/e' septal", "Septal E/e'"), "≥ 11", i.E / i.septalE >= 11, fmt(i.E / i.septalE))
      : crit("ees", t("E/e' septal", "Septal E/e'"), "≥ 11", undefined);
  const criteria: Criterion[] = [
    ee,
    crit("tr", t("TR hızı", "TR velocity"), t("> 2,8 m/s", "> 2.8 m/s"), has(i.trVmax) ? i.trVmax > 2.8 : undefined, has(i.trVmax) ? `${fmt(i.trVmax, 2)} m/s` : undefined),
    crit("dt", t("Deselerasyon zamanı (DT)", "Deceleration time (DT)"), t("< 160 ms (EF düşükse)", "< 160 ms (if EF is reduced)"), has(i.dt) ? i.dt < 160 : undefined, has(i.dt) ? `${fmt(i.dt, 0)} ms` : undefined),
    crit("ivrt", "IVRT", "≤ 65 ms", has(i.ivrt) ? i.ivrt <= 65 : undefined, has(i.ivrt) ? `${fmt(i.ivrt, 0)} ms` : undefined),
  ];
  const avail = criteria.filter((c) => c.state !== "missing");
  const ab = avail.filter((c) => c.state === "abnormal").length;
  let lap: LapStatus = "indeterminate";
  if (avail.length >= 2) lap = ab >= 2 ? "elevated" : ab === 0 || (avail.length >= 3 && ab === 1) ? "normal" : "indeterminate";

  return {
    lap,
    headline:
      lap === "elevated" ? t("AF – dolum basıncı yüksek olası", "AF – filling pressure probably raised") : lap === "normal" ? t("AF – dolum basıncı normal olası", "AF – filling pressure probably normal") : t("AF – dolum basıncı belirsiz", "AF – filling pressure indeterminate"),
    explanation: [
      t("AF'de sinüs algoritması uygulanmaz ve evreleme yapılmaz; LAVI, E/A ve LARS dolum basıncı için kullanılmaz.", "In AF the sinus algorithm does not apply and grading is not done; LAVI, E/A and LARS are not used for filling pressure."),
      t("Ölçümler 5–10 atımın ortalaması ya da önceki iki RR aralığı benzer olan atım (indeks atım) üzerinden alınmalı.", "Average 5–10 beats, or measure on a beat whose two preceding RR intervals are similar (index beat)."),
      avail.length < 2
        ? t("En az iki parametre girin.", "Enter at least two parameters.")
        : t(`${avail.length} parametreden ${ab} tanesi anormal${lap === "elevated" ? ": birden fazla anormal bulgu yüksek LAP lehine." : "."}`, `${ab} of ${avail.length} parameters abnormal${lap === "elevated" ? ": more than one abnormal finding favours raised LAP." : "."}`),
    ],
    criteria,
    tieBreakers: [],
    nextSteps:
      lap === "indeterminate"
        ? [t("TR hızı ve E/e' septal en pratik iki parametredir; ikisini birlikte almaya çalışın.", "TR velocity and septal E/e' are the two most practical parameters; try to obtain both."), t("Ritim kontrolü sonrası tekrar değerlendirme daha güvenilirdir.", "Reassessment after rhythm control is more reliable.")]
        : [],
  };
}

export type Preset = { id: string; label: string; labelEn: string; inputs: Inputs };

export const PRESETS: Preset[] = [
  { id: "normal", label: "Normal (45 yaş)", labelEn: "Normal (age 45)", inputs: { rhythm: "sinus", age: 45, E: 75, A: 55, septalE: 9, lateralE: 13, trVmax: 2.2, lavi: 24, dt: 190 } },
  { id: "g1", label: "Evre I", labelEn: "Grade I", inputs: { rhythm: "sinus", age: 68, E: 48, A: 80, septalE: 5, lateralE: 7, trVmax: 2.4, lavi: 30, dt: 260 } },
  { id: "g2", label: "Evre II", labelEn: "Grade II", inputs: { rhythm: "sinus", age: 66, E: 90, A: 70, septalE: 5, lateralE: 6.5, trVmax: 3.0, lavi: 42, dt: 170, lars: 14 } },
  { id: "g3", label: "Evre III", labelEn: "Grade III", inputs: { rhythm: "sinus", age: 60, E: 110, A: 40, septalE: 4, lateralE: 5.5, trVmax: 3.3, lavi: 52, dt: 130 } },
  { id: "ek", label: "Ek değişken gerekli", labelEn: "Additional variable needed", inputs: { rhythm: "sinus", age: 62, E: 85, A: 75, septalE: 5.5, lateralE: 7, trVmax: 2.5, lavi: 30, lars: 15 } },
  { id: "eksik", label: "Eksik ölçüm (TR yok)", labelEn: "Missing measurement (no TR)", inputs: { rhythm: "sinus", age: 70, E: 80, A: 85, septalE: 5, lateralE: 6.5, lavi: 38 } },
  { id: "af", label: "AF örneği", labelEn: "AF example", inputs: { rhythm: "af", age: 72, E: 105, septalE: 6, trVmax: 3.0, dt: 150, ivrt: 60 } },
];
