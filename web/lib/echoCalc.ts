// Ekokardiyografi hesaplayıcıları (Eko Odası → Hesaplayıcılar).
// Her hesaplayıcı: girdiler, hesap, kılavuz eşiklerine göre yorum, formül ve kaynak.
// Metinler [Türkçe, İngilizce] çiftidir. Eğitim amaçlıdır; klinik kararın yerine geçmez.

export type T2 = [string, string];
export type Level = "normal" | "mild" | "moderate" | "severe" | "info";
export type Option = { v: string; label: T2 };
export type Field = { id: string; label: T2; unit?: string; options?: Option[]; optional?: boolean };
export type Vals = Record<string, string | undefined>;
export type Out = { label: T2; value: number | undefined; unit?: string; digits?: number };
export type Verdict = { level: Level; text: T2 };
export type CatId = "genel" | "lv" | "la" | "sag" | "aort" | "mitral" | "trikuspit" | "protez";

export type Calc = {
  id: string;
  cat: CatId;
  title: T2;
  fields: Field[];
  compute?: (v: Vals) => { outs: Out[]; verdicts: Verdict[] };
  formula: (string | T2)[];
  refs: string[];
  note?: T2;
  /** Ayrı bir sayfadaki araca bağlantı (ör. diyastolik fonksiyon) */
  href?: string;
};

export const CATEGORIES: { id: CatId; label: T2 }[] = [
  { id: "genel", label: ["Genel", "General"] },
  { id: "lv", label: ["Sol ventrikül", "Left ventricle"] },
  { id: "la", label: ["Atriyumlar ve diyastol", "Atria and diastole"] },
  { id: "sag", label: ["Sağ kalp ve pulmoner hemodinami", "Right heart and pulmonary haemodynamics"] },
  { id: "aort", label: ["Aort ve pulmoner kapak", "Aortic and pulmonary valve"] },
  { id: "mitral", label: ["Mitral kapak", "Mitral valve"] },
  { id: "trikuspit", label: ["Triküspit kapak", "Tricuspid valve"] },
  { id: "protez", label: ["Protez kapak", "Prosthetic valve"] },
];

// ---- yardımcılar ----
/** Sayı okur: virgül ondalık kabul edilir; boş/geçersiz → undefined. */
export function num(s: string | undefined): number | undefined {
  if (s == null) return undefined;
  const t = s.trim().replace(/\s/g, "").replace(",", ".");
  if (t === "" || t === "-" || t === ".") return undefined;
  const x = Number(t);
  return Number.isFinite(x) ? x : undefined;
}
const pos = (s: string | undefined) => {
  const x = num(s);
  return x !== undefined && x > 0 ? x : undefined;
};
/** Çaptan (mm) dairesel alan (cm²) */
const areaFromMm = (dmm: number) => Math.PI * (dmm / 20) ** 2;
const ok = (...xs: (number | undefined)[]) => xs.every((x) => x !== undefined && Number.isFinite(x));
const v = (level: Level, tr: string, en: string): Verdict => ({ level, text: [tr, en] });
const f = (n: number, d = 1) => {
  const s = n.toFixed(d);
  return { tr: s.replace(".", ","), en: s };
};

const SEX: Field = {
  id: "sex",
  label: ["Cinsiyet", "Sex"],
  options: [
    { v: "m", label: ["Erkek", "Male"] },
    { v: "f", label: ["Kadın", "Female"] },
  ],
};
const BSA: Field = { id: "bsa", label: ["Vücut yüzey alanı", "Body surface area"], unit: "m²", optional: true };
const LVOTD: Field = { id: "lvotd", label: ["LVOT çapı", "LVOT diameter"], unit: "mm" };
const LVOTVTI: Field = { id: "lvotvti", label: ["LVOT VTI", "LVOT VTI"], unit: "cm" };

// ASE 2015 (Lang) EF aralıkları
function efVerdict(ef: number, sex: string | undefined): Verdict {
  const lo = sex === "f" ? 54 : 52;
  const e = f(ef, 0);
  if (ef >= lo) return v("normal", `EF %${e.tr}: normal (≥ %${lo})`, `EF ${e.en}%: normal (≥ ${lo}%)`);
  if (ef >= 41) return v("mild", `EF %${e.tr}: hafif azalmış (41–${lo - 1})`, `EF ${e.en}%: mildly reduced (41–${lo - 1})`);
  if (ef >= 30) return v("moderate", `EF %${e.tr}: orta derecede azalmış (30–40)`, `EF ${e.en}%: moderately reduced (30–40)`);
  return v("severe", `EF %${e.tr}: ciddi azalmış (< 30)`, `EF ${e.en}%: severely reduced (< 30)`);
}

function sevBy(
  x: number,
  name: T2,
  unit: string,
  digits: number,
  bands: { test: (x: number) => boolean; level: Level; tr: string; en: string }[],
): Verdict {
  const s = f(x, digits);
  const b = bands.find((b) => b.test(x)) ?? bands[bands.length - 1];
  const tr = unit === "%" ? `%${s.tr}` : unit ? `${s.tr} ${unit}` : s.tr;
  const en = unit === "%" ? `${s.en}%` : unit ? `${s.en} ${unit}` : s.en;
  return v(b.level, `${name[0]} ${tr}: ${b.tr}`, `${name[1]} ${en}: ${b.en}`);
}

// ---- hesaplayıcılar ----
export const CALCS: Calc[] = [
  // ===== Genel =====
  {
    id: "vya",
    cat: "genel",
    title: ["Vücut yüzey alanı (VYA) ve VKİ", "Body surface area (BSA) and BMI"],
    fields: [
      { id: "h", label: ["Boy", "Height"], unit: "cm" },
      { id: "w", label: ["Kilo", "Weight"], unit: "kg" },
    ],
    compute: (x) => {
      const h = pos(x.h), w = pos(x.w);
      const most = ok(h, w) ? Math.sqrt((h! * w!) / 3600) : undefined;
      const dub = ok(h, w) ? 0.007184 * w! ** 0.425 * h! ** 0.725 : undefined;
      const bmi = ok(h, w) ? w! / (h! / 100) ** 2 : undefined;
      const verdicts: Verdict[] = [];
      if (bmi !== undefined && bmi >= 30)
        verdicts.push(v("info", "VKİ ≥ 30: protez kapakta hasta-protez uyumsuzluğu eşikleri düşük tutulur (EOAi ≤ 0,70 / ≤ 0,55).", "BMI ≥ 30: lower patient–prosthesis mismatch thresholds apply (EOAi ≤ 0.70 / ≤ 0.55)."));
      return {
        outs: [
          { label: ["VYA (Mosteller)", "BSA (Mosteller)"], value: most, unit: "m²", digits: 2 },
          { label: ["VYA (DuBois)", "BSA (DuBois)"], value: dub, unit: "m²", digits: 2 },
          { label: ["VKİ", "BMI"], value: bmi, unit: "kg/m²", digits: 1 },
        ],
        verdicts,
      };
    },
    formula: [["Mosteller: VYA = √(boy × kilo / 3600)", "Mosteller: BSA = √(height × weight / 3600)"], ["DuBois: VYA = 0,007184 × kilo^0,425 × boy^0,725", "DuBois: BSA = 0.007184 × weight^0.425 × height^0.725"], ["VKİ = kilo / boy(m)²", "BMI = weight / height(m)²"]],
    refs: ["Mosteller RD. N Engl J Med 1987;317:1098.", "Du Bois D, Du Bois EF. Arch Intern Med 1916;17:863-71."],
  },
  {
    id: "bernoulli",
    cat: "genel",
    title: ["Basınç gradyanı (Bernoulli)", "Pressure gradient (Bernoulli)"],
    fields: [
      { id: "v2", label: ["Tepe hız", "Peak velocity"], unit: "m/s" },
      { id: "v1", label: ["Proksimal hız", "Proximal velocity"], unit: "m/s", optional: true },
    ],
    compute: (x) => {
      const v2 = pos(x.v2), v1 = pos(x.v1);
      const simple = v2 !== undefined ? 4 * v2 * v2 : undefined;
      const full = v2 !== undefined && v1 !== undefined ? 4 * (v2 * v2 - v1 * v1) : undefined;
      const verdicts: Verdict[] = [];
      if (v1 !== undefined && v1 > 1.5)
        verdicts.push(v("info", "Proksimal hız > 1,5 m/s: uzun Bernoulli (4 × (V₂² − V₁²)) kullanılmalı.", "Proximal velocity > 1.5 m/s: use the expanded Bernoulli equation (4 × (V₂² − V₁²))."));
      return {
        outs: [
          { label: ["Gradyan (4V²)", "Gradient (4V²)"], value: simple, unit: "mmHg", digits: 0 },
          { label: ["Gradyan 4(V₂² − V₁²)", "Gradient 4(V₂² − V₁²)"], value: full, unit: "mmHg", digits: 0 },
        ],
        verdicts,
      };
    },
    formula: ["ΔP = 4 × V²", "ΔP = 4 × (V₂² − V₁²)"],
    refs: ["Baumgartner H ve ark. J Am Soc Echocardiogr 2009;22:1-23."],
  },
  {
    id: "qpqs",
    cat: "genel",
    title: ["Şant oranı (Qp/Qs)", "Shunt ratio (Qp/Qs)"],
    fields: [
      { id: "rvotd", label: ["RVOT çapı", "RVOT diameter"], unit: "mm" },
      { id: "rvotvti", label: ["RVOT VTI", "RVOT VTI"], unit: "cm" },
      LVOTD,
      LVOTVTI,
    ],
    compute: (x) => {
      const rd = pos(x.rvotd), rv = pos(x.rvotvti), ld = pos(x.lvotd), lv = pos(x.lvotvti);
      const qp = ok(rd, rv) ? areaFromMm(rd!) * rv! : undefined;
      const qs = ok(ld, lv) ? areaFromMm(ld!) * lv! : undefined;
      const r = ok(qp, qs) ? qp! / qs! : undefined;
      const verdicts: Verdict[] = [];
      if (r !== undefined) {
        const s = f(r, 2);
        if (r >= 2) verdicts.push(v("severe", `Qp/Qs ${s.tr}: büyük şant (≥ 2)`, `Qp/Qs ${s.en}: large shunt (≥ 2)`));
        else if (r >= 1.5) verdicts.push(v("moderate", `Qp/Qs ${s.tr}: hemodinamik olarak anlamlı şant (≥ 1,5)`, `Qp/Qs ${s.en}: haemodynamically significant shunt (≥ 1.5)`));
        else if (r > 1) verdicts.push(v("mild", `Qp/Qs ${s.tr}: küçük şant (< 1,5)`, `Qp/Qs ${s.en}: small shunt (< 1.5)`));
        else verdicts.push(v("normal", `Qp/Qs ${s.tr}: anlamlı soldan sağa şant yok`, `Qp/Qs ${s.en}: no significant left-to-right shunt`));
      }
      return {
        outs: [
          { label: ["Qp (RVOT atım hacmi)", "Qp (RVOT stroke volume)"], value: qp, unit: "mL", digits: 0 },
          { label: ["Qs (LVOT atım hacmi)", "Qs (LVOT stroke volume)"], value: qs, unit: "mL", digits: 0 },
          { label: ["Qp/Qs", "Qp/Qs"], value: r, digits: 2 },
        ],
        verdicts,
      };
    },
    formula: [["Qp = π × (RVOT çapı/2)² × RVOT VTI", "Qp = π × (RVOT diameter/2)² × RVOT VTI"], ["Qs = π × (LVOT çapı/2)² × LVOT VTI", "Qs = π × (LVOT diameter/2)² × LVOT VTI"], "Qp/Qs = Qp / Qs"],
    refs: ["Silvestry FE ve ark. J Am Soc Echocardiogr 2015;28:910-58."],
  },

  // ===== Sol ventrikül =====
  {
    id: "lv-kutle",
    cat: "lv",
    title: ["LV kütlesi, RWT ve geometri", "LV mass, RWT and geometry"],
    fields: [
      SEX,
      { id: "ivs", label: ["IVSd", "IVSd"], unit: "mm" },
      { id: "lvid", label: ["LVIDd", "LVIDd"], unit: "mm" },
      { id: "pw", label: ["PWd", "PWd"], unit: "mm" },
      BSA,
    ],
    compute: (x) => {
      const ivs = pos(x.ivs), lvid = pos(x.lvid), pw = pos(x.pw), bsa = pos(x.bsa);
      const male = x.sex !== "f";
      const mass = ok(ivs, lvid, pw) ? 0.8 * 1.04 * ((ivs! + lvid! + pw!) / 10) ** 3 - 0.8 * 1.04 * (lvid! / 10) ** 3 + 0.6 : undefined;
      const lvmi = mass !== undefined && bsa ? mass / bsa : undefined;
      const rwt = ok(pw, lvid) ? (2 * pw!) / lvid! : undefined;
      const verdicts: Verdict[] = [];
      if (lvmi !== undefined) {
        const b = male ? [115, 131, 148] : [95, 108, 121];
        verdicts.push(
          sevBy(lvmi, ["LVKİ", "LVMi"], "g/m²", 0, [
            { test: (y) => y <= b[0], level: "normal", tr: `normal (≤ ${b[0]})`, en: `normal (≤ ${b[0]})` },
            { test: (y) => y <= b[1], level: "mild", tr: `hafif artmış (${b[0] + 1}–${b[1]})`, en: `mildly increased (${b[0] + 1}–${b[1]})` },
            { test: (y) => y <= b[2], level: "moderate", tr: `orta derecede artmış (${b[1] + 1}–${b[2]})`, en: `moderately increased (${b[1] + 1}–${b[2]})` },
            { test: () => true, level: "severe", tr: `ciddi artmış (≥ ${b[2] + 1})`, en: `severely increased (≥ ${b[2] + 1})` },
          ]),
        );
      }
      if (rwt !== undefined && lvmi !== undefined) {
        const hyp = lvmi > (male ? 115 : 95);
        const conc = rwt > 0.42;
        const g: [Level, string, string] = hyp
          ? conc ? ["moderate", "Konsantrik hipertrofi", "Concentric hypertrophy"] : ["moderate", "Eksantrik hipertrofi", "Eccentric hypertrophy"]
          : conc ? ["mild", "Konsantrik remodeling", "Concentric remodelling"] : ["normal", "Normal geometri", "Normal geometry"];
        verdicts.push(v(g[0], `Geometri: ${g[1]} (RWT ${f(rwt, 2).tr}, eşik 0,42)`, `Geometry: ${g[2]} (RWT ${f(rwt, 2).en}, cut-off 0.42)`));
      } else if (rwt !== undefined) {
        verdicts.push(v(rwt > 0.42 ? "mild" : "normal", `RWT ${f(rwt, 2).tr}: ${rwt > 0.42 ? "artmış (> 0,42)" : "normal (≤ 0,42)"}. Geometri için VYA girin.`, `RWT ${f(rwt, 2).en}: ${rwt > 0.42 ? "increased (> 0.42)" : "normal (≤ 0.42)"}. Enter BSA for geometry.`));
      }
      return {
        outs: [
          { label: ["LV kütlesi", "LV mass"], value: mass, unit: "g", digits: 0 },
          { label: ["LV kütle indeksi", "LV mass index"], value: lvmi, unit: "g/m²", digits: 0 },
          { label: ["Rölatif duvar kalınlığı (RWT)", "Relative wall thickness (RWT)"], value: rwt, digits: 2 },
        ],
        verdicts,
      };
    },
    formula: [["LV kütlesi = 0,8 × 1,04 × [(IVSd + LVIDd + PWd)³ − LVIDd³] + 0,6 g (cm)", "LV mass = 0.8 × 1.04 × [(IVSd + LVIDd + PWd)³ − LVIDd³] + 0.6 g (cm)"], "RWT = 2 × PWd / LVIDd"],
    refs: ["Lang RM ve ark. J Am Soc Echocardiogr 2015;28:1-39.", "Devereux RB ve ark. Am J Cardiol 1986;57:450-8."],
  },
  {
    id: "teichholz",
    cat: "lv",
    title: ["EF ve FS (Teichholz)", "EF and FS (Teichholz)"],
    fields: [SEX, { id: "d", label: ["LVIDd", "LVIDd"], unit: "mm" }, { id: "s", label: ["LVIDs", "LVIDs"], unit: "mm" }],
    compute: (x) => {
      const d = pos(x.d), s = pos(x.s);
      const vol = (mm: number) => { const c = mm / 10; return (7 / (2.4 + c)) * c ** 3; };
      const edv = d ? vol(d) : undefined, esv = s ? vol(s) : undefined;
      const ef = ok(edv, esv) ? ((edv! - esv!) / edv!) * 100 : undefined;
      const fs = ok(d, s) ? ((d! - s!) / d!) * 100 : undefined;
      return {
        outs: [
          { label: ["EDV", "EDV"], value: edv, unit: "mL", digits: 0 },
          { label: ["ESV", "ESV"], value: esv, unit: "mL", digits: 0 },
          { label: ["Ejeksiyon fraksiyonu", "Ejection fraction"], value: ef, unit: "%", digits: 0 },
          { label: ["Fraksiyonel kısalma", "Fractional shortening"], value: fs, unit: "%", digits: 0 },
        ],
        verdicts: ef !== undefined ? [efVerdict(ef, x.sex)] : [],
      };
    },
    formula: [["V = 7 / (2,4 + D) × D³ (D: cm)", "V = 7 / (2.4 + D) × D³ (D: cm)"], "EF = (EDV − ESV) / EDV", "FS = (LVIDd − LVIDs) / LVIDd"],
    note: ["Bölgesel duvar hareket bozukluğunda Teichholz önerilmez; biplan Simpson kullanın.", "Teichholz is not recommended with regional wall motion abnormalities; use biplane Simpson."],
    refs: ["Teichholz LE ve ark. Am J Cardiol 1976;37:7-11.", "Lang RM ve ark. J Am Soc Echocardiogr 2015;28:1-39."],
  },
  {
    id: "simpson",
    cat: "lv",
    title: ["EF ve hacim indeksleri (biplan Simpson)", "EF and volume indices (biplane Simpson)"],
    fields: [SEX, { id: "edv", label: ["EDV", "EDV"], unit: "mL" }, { id: "esv", label: ["ESV", "ESV"], unit: "mL" }, BSA],
    compute: (x) => {
      const edv = pos(x.edv), esv = pos(x.esv), bsa = pos(x.bsa);
      const male = x.sex !== "f";
      const ef = ok(edv, esv) ? ((edv! - esv!) / edv!) * 100 : undefined;
      const sv = ok(edv, esv) ? edv! - esv! : undefined;
      const edvi = edv && bsa ? edv / bsa : undefined;
      const esvi = esv && bsa ? esv / bsa : undefined;
      const verdicts: Verdict[] = [];
      if (ef !== undefined) verdicts.push(efVerdict(ef, x.sex));
      if (edvi !== undefined) {
        const lim = male ? 74 : 61;
        verdicts.push(v(edvi > lim ? "mild" : "normal", `EDVi ${f(edvi, 0).tr} mL/m²: ${edvi > lim ? "artmış" : "normal"} (üst sınır ${lim})`, `EDVi ${f(edvi, 0).en} mL/m²: ${edvi > lim ? "increased" : "normal"} (upper limit ${lim})`));
      }
      if (esvi !== undefined) {
        const lim = male ? 31 : 24;
        verdicts.push(v(esvi > lim ? "mild" : "normal", `ESVi ${f(esvi, 0).tr} mL/m²: ${esvi > lim ? "artmış" : "normal"} (üst sınır ${lim})`, `ESVi ${f(esvi, 0).en} mL/m²: ${esvi > lim ? "increased" : "normal"} (upper limit ${lim})`));
      }
      return {
        outs: [
          { label: ["Ejeksiyon fraksiyonu", "Ejection fraction"], value: ef, unit: "%", digits: 0 },
          { label: ["Atım hacmi", "Stroke volume"], value: sv, unit: "mL", digits: 0 },
          { label: ["EDV indeksi", "EDV index"], value: edvi, unit: "mL/m²", digits: 0 },
          { label: ["ESV indeksi", "ESV index"], value: esvi, unit: "mL/m²", digits: 0 },
        ],
        verdicts,
      };
    },
    formula: ["EF = (EDV − ESV) / EDV", ["Atım hacmi = EDV − ESV", "Stroke volume = EDV − ESV"], ["İndeks = hacim / VYA", "Index = volume / BSA"]],
    refs: ["Lang RM ve ark. J Am Soc Echocardiogr 2015;28:1-39."],
  },
  {
    id: "lvot-sv",
    cat: "lv",
    title: ["Atım hacmi ve kalp debisi (LVOT)", "Stroke volume and cardiac output (LVOT)"],
    fields: [LVOTD, LVOTVTI, { id: "hr", label: ["Kalp hızı", "Heart rate"], unit: "/dk" }, BSA],
    compute: (x) => {
      const d = pos(x.lvotd), vti = pos(x.lvotvti), hr = pos(x.hr), bsa = pos(x.bsa);
      const area = d ? areaFromMm(d) : undefined;
      const sv = ok(area, vti) ? area! * vti! : undefined;
      const co = sv !== undefined && hr ? (sv * hr) / 1000 : undefined;
      const svi = sv !== undefined && bsa ? sv / bsa : undefined;
      const ci = co !== undefined && bsa ? co / bsa : undefined;
      const verdicts: Verdict[] = [];
      if (svi !== undefined)
        verdicts.push(Math.round(svi) < 35
          ? v("moderate", `SVi ${f(svi, 0).tr} mL/m²: düşük akım (< 35)`, `SVi ${f(svi, 0).en} mL/m²: low flow (< 35)`)
          : v("normal", `SVi ${f(svi, 0).tr} mL/m²: normal akım (≥ 35)`, `SVi ${f(svi, 0).en} mL/m²: normal flow (≥ 35)`));
      if (ci !== undefined)
        verdicts.push(ci < 2.2
          ? v("moderate", `Kardiyak indeks ${f(ci, 1).tr} L/dk/m²: düşük (< 2,2)`, `Cardiac index ${f(ci, 1).en} L/min/m²: low (< 2.2)`)
          : v("normal", `Kardiyak indeks ${f(ci, 1).tr} L/dk/m²`, `Cardiac index ${f(ci, 1).en} L/min/m²`));
      return {
        outs: [
          { label: ["LVOT alanı", "LVOT area"], value: area, unit: "cm²", digits: 2 },
          { label: ["Atım hacmi", "Stroke volume"], value: sv, unit: "mL", digits: 0 },
          { label: ["Kalp debisi", "Cardiac output"], value: co, unit: "L/dk", digits: 1 },
          { label: ["Atım hacmi indeksi", "Stroke volume index"], value: svi, unit: "mL/m²", digits: 0 },
          { label: ["Kardiyak indeks", "Cardiac index"], value: ci, unit: "L/dk/m²", digits: 1 },
        ],
        verdicts,
      };
    },
    formula: [["LVOT alanı = π × (LVOT çapı / 2)²", "LVOT area = π × (LVOT diameter / 2)²"], ["Atım hacmi = LVOT alanı × LVOT VTI", "Stroke volume = LVOT area × LVOT VTI"], ["Kalp debisi = atım hacmi × kalp hızı", "Cardiac output = stroke volume × heart rate"]],
    refs: ["Quiñones MA ve ark. J Am Soc Echocardiogr 2002;15:167-84."],
  },
  {
    id: "dpdt",
    cat: "lv",
    title: ["LV dP/dt (MY jetinden)", "LV dP/dt (from MR jet)"],
    fields: [{ id: "t", label: ["1 → 3 m/s arası süre", "Time from 1 to 3 m/s"], unit: "ms" }],
    compute: (x) => {
      const t = pos(x.t);
      const dpdt = t ? 32 / (t / 1000) : undefined;
      const verdicts: Verdict[] = [];
      if (dpdt !== undefined) {
        const s = f(dpdt, 0);
        if (dpdt >= 1200) verdicts.push(v("normal", `dP/dt ${s.tr} mmHg/s: normal (≥ 1200)`, `dP/dt ${s.en} mmHg/s: normal (≥ 1200)`));
        else if (dpdt >= 600) verdicts.push(v("moderate", `dP/dt ${s.tr} mmHg/s: azalmış sistolik fonksiyon (< 1200)`, `dP/dt ${s.en} mmHg/s: reduced systolic function (< 1200)`));
        else verdicts.push(v("severe", `dP/dt ${s.tr} mmHg/s: belirgin azalmış (< 600, kötü prognoz)`, `dP/dt ${s.en} mmHg/s: markedly reduced (< 600, poor prognosis)`));
      }
      return { outs: [{ label: ["dP/dt", "dP/dt"], value: dpdt, unit: "mmHg/s", digits: 0 }], verdicts };
    },
    formula: ["dP/dt = (4 × 3² − 4 × 1²) / Δt = 32 mmHg / Δt"],
    refs: ["Kolias TJ ve ark. J Am Coll Cardiol 2000;36:1594-9.", "Lang RM ve ark. J Am Soc Echocardiogr 2015;28:1-39."],
  },
  {
    id: "gls",
    cat: "lv",
    title: ["Global longitudinal strain (GLS)", "Global longitudinal strain (GLS)"],
    fields: [
      { id: "gls", label: ["GLS", "GLS"], unit: "%" },
      { id: "base", label: ["Başlangıç GLS (kardiyo-onkoloji)", "Baseline GLS (cardio-oncology)"], unit: "%", optional: true },
    ],
    compute: (x) => {
      const g0 = num(x.gls), b0 = num(x.base);
      const g = g0 !== undefined && g0 !== 0 ? Math.abs(g0) : undefined;
      const b = b0 !== undefined && b0 !== 0 ? Math.abs(b0) : undefined;
      const rel = ok(g, b) ? ((b! - g!) / b!) * 100 : undefined;
      const verdicts: Verdict[] = [];
      if (g !== undefined) {
        const s = f(g, 1);
        if (g >= 18) verdicts.push(v("normal", `GLS −%${s.tr}: normal (−%18'den daha negatif)`, `GLS −${s.en}%: normal (more negative than −18%)`));
        else if (g >= 16) verdicts.push(v("mild", `GLS −%${s.tr}: sınırda (−%16 ile −%18 arası)`, `GLS −${s.en}%: borderline (−16% to −18%)`));
        else verdicts.push(v("moderate", `GLS −%${s.tr}: azalmış (−%16'dan daha pozitif)`, `GLS −${s.en}%: reduced (less negative than −16%)`));
      }
      if (rel !== undefined) {
        const s = f(rel, 0);
        verdicts.push(rel > 15
          ? v("severe", `Başlangıca göre göreceli azalma %${s.tr}: > %15, kardiyotoksisite lehine`, `Relative fall from baseline ${s.en}%: > 15%, suggests cardiotoxicity`)
          : v("normal", `Başlangıca göre göreceli değişim %${s.tr}: anlamlı düşüş yok (≤ %15)`, `Relative change from baseline ${s.en}%: no significant fall (≤ 15%)`));
      }
      return { outs: [{ label: ["Göreceli GLS azalması", "Relative GLS reduction"], value: rel, unit: "%", digits: 0 }], verdicts };
    },
    formula: [["Göreceli azalma = (|başlangıç GLS| − |güncel GLS|) / |başlangıç GLS|", "Relative reduction = (|baseline GLS| − |current GLS|) / |baseline GLS|"]],
    note: ["Normal sınırlar yazılıma ve satıcıya göre değişir.", "Normal limits vary by vendor and software."],
    refs: ["Lang RM ve ark. J Am Soc Echocardiogr 2015;28:1-39.", "Lyon AR ve ark. Eur Heart J 2022;43:4229-4361 (ESC kardiyo-onkoloji)."],
  },
  {
    id: "lvot-hkmp",
    cat: "lv",
    title: ["LVOT gradyanı (HKMP)", "LVOT gradient (HCM)"],
    fields: [{ id: "v", label: ["LVOT tepe hız (CW)", "Peak LVOT velocity (CW)"], unit: "m/s" }],
    compute: (x) => {
      const vel = pos(x.v);
      const g = vel ? 4 * vel * vel : undefined;
      const verdicts: Verdict[] = [];
      if (g !== undefined) {
        const s = f(g, 0);
        if (g >= 50) verdicts.push(v("severe", `${s.tr} mmHg: hemodinamik olarak anlamlı obstrüksiyon (≥ 50)`, `${s.en} mmHg: haemodynamically significant obstruction (≥ 50)`));
        else if (g >= 30) verdicts.push(v("moderate", `${s.tr} mmHg: LVOT obstrüksiyonu (≥ 30)`, `${s.en} mmHg: LVOT obstruction (≥ 30)`));
        else verdicts.push(v("normal", `${s.tr} mmHg: istirahatte obstrüksiyon yok (< 30). Valsalva/egzersizle provokasyon düşünülebilir.`, `${s.en} mmHg: no resting obstruction (< 30). Consider Valsalva/exercise provocation.`));
      }
      return { outs: [{ label: ["Tepe gradyan", "Peak gradient"], value: g, unit: "mmHg", digits: 0 }], verdicts };
    },
    formula: ["ΔP = 4 × V²"],
    note: ["MY jetini LVOT sinyaline karıştırmayın (geç tepeli, hançer şekilli LVOT dalgası).", "Do not confuse the MR jet with the LVOT signal (late-peaking, dagger-shaped LVOT envelope)."],
    refs: ["Arbelo E ve ark. Eur Heart J 2023;44:3503-3626 (ESC kardiyomiyopati)."],
  },

  // ===== Atriyumlar ve diyastol =====
  {
    id: "la-hacim",
    cat: "la",
    title: ["Sol atriyum hacmi (alan-uzunluk)", "Left atrial volume (area–length)"],
    fields: [
      { id: "a1", label: ["A4C LA alanı", "A4C LA area"], unit: "cm²" },
      { id: "a2", label: ["A2C LA alanı", "A2C LA area"], unit: "cm²" },
      { id: "l", label: ["En kısa LA uzunluğu", "Shortest LA length"], unit: "mm" },
      BSA,
    ],
    compute: (x) => {
      const a1 = pos(x.a1), a2 = pos(x.a2), l = pos(x.l), bsa = pos(x.bsa);
      const vol = ok(a1, a2, l) ? (0.85 * a1! * a2!) / (l! / 10) : undefined;
      const lavi = vol !== undefined && bsa ? vol / bsa : undefined;
      const verdicts: Verdict[] = [];
      if (lavi !== undefined)
        verdicts.push(
          sevBy(lavi, ["LAVI", "LAVI"], "mL/m²", 0, [
            { test: (y) => y <= 34, level: "normal", tr: "normal (≤ 34)", en: "normal (≤ 34)" },
            { test: (y) => y <= 41, level: "mild", tr: "hafif dilate (35–41)", en: "mildly dilated (35–41)" },
            { test: (y) => y <= 48, level: "moderate", tr: "orta derecede dilate (42–48)", en: "moderately dilated (42–48)" },
            { test: () => true, level: "severe", tr: "ciddi dilate (> 48)", en: "severely dilated (> 48)" },
          ]),
        );
      return {
        outs: [
          { label: ["LA hacmi", "LA volume"], value: vol, unit: "mL", digits: 0 },
          { label: ["LA hacim indeksi", "LA volume index"], value: lavi, unit: "mL/m²", digits: 0 },
        ],
        verdicts,
      };
    },
    formula: [["LA hacmi = 0,85 × A4C alanı × A2C alanı / L (L: cm)", "LA volume = 0.85 × A4C area × A2C area / L (L: cm)"]],
    refs: ["Lang RM ve ark. J Am Soc Echocardiogr 2015;28:1-39."],
  },
  {
    id: "diyastolik",
    cat: "la",
    title: ["Diyastolik fonksiyon ve dolum basıncı (ASE 2025)", "Diastolic function and filling pressure (ASE 2025)"],
    fields: [],
    formula: ["E/e', e', TR hızı, LAVI, LARS, PV S/D, IVRT"],
    refs: ["Nagueh SF ve ark. J Am Soc Echocardiogr 2025;38:537-569."],
    href: "/eko-odasi/diyastolik-fonksiyon",
  },

  // ===== Sağ kalp ve pulmoner hemodinami =====
  {
    id: "rap",
    cat: "sag",
    title: ["Sağ atriyum basıncı (VCI)", "Right atrial pressure (IVC)"],
    fields: [
      { id: "ivc", label: ["VCI çapı", "IVC diameter"], unit: "mm" },
      { id: "col", label: ["Sniff ile kollaps", "Collapse with sniff"], options: [
        { v: "gt", label: ["> %50", "> 50%"] },
        { v: "lt", label: ["< %50", "< 50%"] },
      ] },
    ],
    compute: (x) => {
      const d = pos(x.ivc);
      if (d === undefined) return { outs: [{ label: ["Tahmini RAP", "Estimated RAP"], value: undefined, unit: "mmHg" }], verdicts: [] };
      const big = d > 21, col = x.col !== "lt";
      const rap = !big && col ? 3 : big && !col ? 15 : 8;
      const range = rap === 3 ? "0–5" : rap === 15 ? "10–20" : "5–10";
      const lvl: Level = rap === 3 ? "normal" : rap === 8 ? "mild" : "moderate";
      return {
        outs: [{ label: ["Tahmini RAP", "Estimated RAP"], value: rap, unit: "mmHg", digits: 0 }],
        verdicts: [v(lvl, `RAP ≈ ${rap} mmHg (aralık ${range})`, `RAP ≈ ${rap} mmHg (range ${range})`)],
      };
    },
    formula: [["VCI ≤ 21 mm ve kollaps > %50 → 3 mmHg", "IVC ≤ 21 mm and collapse > 50% → 3 mmHg"], ["VCI > 21 mm ve kollaps < %50 → 15 mmHg", "IVC > 21 mm and collapse < 50% → 15 mmHg"], ["Diğer durumlar → 8 mmHg", "Otherwise → 8 mmHg"]],
    refs: ["Rudski LG ve ark. J Am Soc Echocardiogr 2010;23:685-713."],
  },
  {
    id: "spap",
    cat: "sag",
    title: ["Sistolik PA basıncı ve PH olasılığı", "Systolic PA pressure and PH probability"],
    fields: [
      { id: "tr", label: ["TR tepe hız", "Peak TR velocity"], unit: "m/s" },
      { id: "rap", label: ["RAP", "RAP"], unit: "mmHg", options: [
        { v: "3", label: ["3 mmHg", "3 mmHg"] },
        { v: "8", label: ["8 mmHg", "8 mmHg"] },
        { v: "15", label: ["15 mmHg", "15 mmHg"] },
      ] },
    ],
    compute: (x) => {
      const tr = pos(x.tr), rap = num(x.rap) ?? 3;
      const grad = tr ? 4 * tr * tr : undefined;
      const spap = grad !== undefined ? grad + rap : undefined;
      const verdicts: Verdict[] = [];
      if (tr !== undefined) {
        const s = f(tr, 1);
        if (tr > 3.4) verdicts.push(v("severe", `TR ${s.tr} m/s (> 3,4): PH ekokardiyografik olasılığı yüksek`, `TR ${s.en} m/s (> 3.4): high echocardiographic probability of PH`));
        else if (tr > 2.8) verdicts.push(v("moderate", `TR ${s.tr} m/s (2,9–3,4): PH olasılığı orta; ek PH bulgusu varsa yüksek`, `TR ${s.en} m/s (2.9–3.4): intermediate probability; high if other PH signs present`));
        else verdicts.push(v("normal", `TR ${s.tr} m/s (≤ 2,8): ek PH bulgusu yoksa olasılık düşük, varsa orta`, `TR ${s.en} m/s (≤ 2.8): low probability without other PH signs, intermediate with them`));
      }
      return {
        outs: [
          { label: ["TR gradyanı", "TR gradient"], value: grad, unit: "mmHg", digits: 0 },
          { label: ["sPAP", "sPAP"], value: spap, unit: "mmHg", digits: 0 },
        ],
        verdicts,
      };
    },
    formula: ["sPAP = 4 × TR Vmax² + RAP"],
    note: ["Ek PH bulguları: RV/LV bazal çap > 1,0, septal düzleşme (LVEI > 1,1), RVOT AcT < 105 ms veya çentik, erken diyastolik PR > 2,2 m/s, PA çapı > 25 mm, VCI > 21 mm ve kollaps azalmış, RA alanı > 18 cm², TAPSE/sPAP < 0,55.", "Other PH signs: RV/LV basal ratio > 1.0, septal flattening (LVEI > 1.1), RVOT AcT < 105 ms or notching, early diastolic PR > 2.2 m/s, PA diameter > 25 mm, IVC > 21 mm with reduced collapse, RA area > 18 cm², TAPSE/sPAP < 0.55."],
    refs: ["Humbert M ve ark. Eur Heart J 2022;43:3618-3731 (ESC/ERS PH)."],
  },
  {
    id: "mpap",
    cat: "sag",
    title: ["Ortalama ve diyastolik PA basıncı", "Mean and diastolic PA pressure"],
    fields: [
      { id: "act", label: ["RVOT akselerasyon zamanı (AcT)", "RVOT acceleration time (AcT)"], unit: "ms", optional: true },
      { id: "spap", label: ["sPAP", "sPAP"], unit: "mmHg", optional: true },
      { id: "pre", label: ["PR erken diyastolik hız", "PR early diastolic velocity"], unit: "m/s", optional: true },
      { id: "ped", label: ["PR diyastol sonu hız", "PR end-diastolic velocity"], unit: "m/s", optional: true },
      { id: "rap", label: ["RAP", "RAP"], unit: "mmHg", optional: true },
    ],
    compute: (x) => {
      const act = pos(x.act), spap = pos(x.spap), pre = pos(x.pre), ped = pos(x.ped), rap = num(x.rap) ?? 3;
      const mahan = act ? 79 - 0.45 * act : undefined;
      const chemla = spap ? 0.61 * spap + 2 : undefined;
      const prm = pre ? 4 * pre * pre + rap : undefined;
      const padp = ped ? 4 * ped * ped + rap : undefined;
      const verdicts: Verdict[] = [];
      const best = prm ?? chemla ?? mahan;
      if (best !== undefined)
        verdicts.push(best > 20
          ? v("moderate", `Tahmini mPAP ${f(best, 0).tr} mmHg: > 20 (PH tanım eşiği)`, `Estimated mPAP ${f(best, 0).en} mmHg: > 20 (PH threshold)`)
          : v("normal", `Tahmini mPAP ${f(best, 0).tr} mmHg: ≤ 20`, `Estimated mPAP ${f(best, 0).en} mmHg: ≤ 20`));
      if (act !== undefined && act < 105)
        verdicts.push(v("moderate", `AcT ${f(act, 0).tr} ms < 105: ek PH bulgusu`, `AcT ${f(act, 0).en} ms < 105: additional PH sign`));
      if (pre !== undefined && pre > 2.2)
        verdicts.push(v("moderate", `Erken diyastolik PR ${f(pre, 1).tr} m/s > 2,2: ek PH bulgusu`, `Early diastolic PR ${f(pre, 1).en} m/s > 2.2: additional PH sign`));
      return {
        outs: [
          { label: ["mPAP (PR erken hız + RAP)", "mPAP (early PR velocity + RAP)"], value: prm, unit: "mmHg", digits: 0 },
          { label: ["mPAP (Chemla: 0,61 × sPAP + 2)", "mPAP (Chemla: 0.61 × sPAP + 2)"], value: chemla, unit: "mmHg", digits: 0 },
          { label: ["mPAP (Mahan: 79 − 0,45 × AcT)", "mPAP (Mahan: 79 − 0.45 × AcT)"], value: mahan, unit: "mmHg", digits: 0 },
          { label: ["PA diyastolik basıncı", "PA diastolic pressure"], value: padp, unit: "mmHg", digits: 0 },
        ],
        verdicts,
      };
    },
    formula: [["mPAP = 4 × (PR erken diyastolik hız)² + RAP", "mPAP = 4 × (early diastolic PR velocity)² + RAP"], ["mPAP = 0,61 × sPAP + 2", "mPAP = 0.61 × sPAP + 2"], ["mPAP = 79 − 0,45 × AcT", "mPAP = 79 − 0.45 × AcT"], ["PADP = 4 × (PR diyastol sonu hız)² + RAP", "PADP = 4 × (end-diastolic PR velocity)² + RAP"]],
    note: ["Yalnızca elinizdeki ölçümleri girin; her yöntem ayrı hesaplanır. RAP boşsa 3 mmHg alınır.", "Enter only the measurements you have; each method is calculated separately. RAP defaults to 3 mmHg."],
    refs: ["Chemla D ve ark. Chest 2004;126:1313-7.", "Mahan G ve ark. Circulation 1983;68(Suppl III):367.", "Rudski LG ve ark. J Am Soc Echocardiogr 2010;23:685-713.", "Humbert M ve ark. Eur Heart J 2022;43:3618-3731."],
  },
  {
    id: "pvr",
    cat: "sag",
    title: ["Pulmoner vasküler direnç (Abbas)", "Pulmonary vascular resistance (Abbas)"],
    fields: [
      { id: "tr", label: ["TR tepe hız", "Peak TR velocity"], unit: "m/s" },
      { id: "vti", label: ["RVOT VTI", "RVOT VTI"], unit: "cm" },
    ],
    compute: (x) => {
      const tr = pos(x.tr), vti = pos(x.vti);
      const ratio = ok(tr, vti) ? tr! / vti! : undefined;
      const pvr = ratio !== undefined ? ratio * 10 + 0.16 : undefined;
      const verdicts: Verdict[] = [];
      if (ratio !== undefined)
        verdicts.push(ratio > 0.175
          ? v("moderate", `TRV/VTI ${f(ratio, 3).tr} > 0,175: PVR > 2 WU lehine`, `TRV/VTI ${f(ratio, 3).en} > 0.175: suggests PVR > 2 WU`)
          : v("normal", `TRV/VTI ${f(ratio, 3).tr} ≤ 0,175: PVR normal sınırda`, `TRV/VTI ${f(ratio, 3).en} ≤ 0.175: PVR within normal range`));
      return {
        outs: [
          { label: ["TRV / RVOT VTI", "TRV / RVOT VTI"], value: ratio, digits: 3 },
          { label: ["Tahmini PVR", "Estimated PVR"], value: pvr, unit: "WU", digits: 1 },
        ],
        verdicts,
      };
    },
    formula: [["PVR (WU) = 10 × TRV (m/s) / RVOT VTI (cm) + 0,16", "PVR (WU) = 10 × TRV (m/s) / RVOT VTI (cm) + 0.16"]],
    note: ["Yüksek PVR'de (> 6–8 WU) güvenilirliği azalır.", "Less reliable when PVR is high (> 6–8 WU)."],
    refs: ["Abbas AE ve ark. J Am Coll Cardiol 2003;41:1021-7.", "Humbert M ve ark. Eur Heart J 2022;43:3618-3731."],
  },
  {
    id: "tapse-spap",
    cat: "sag",
    title: ["TAPSE/sPAP (RV–PA eşleşmesi)", "TAPSE/sPAP (RV–PA coupling)"],
    fields: [
      { id: "tapse", label: ["TAPSE", "TAPSE"], unit: "mm" },
      { id: "spap", label: ["sPAP", "sPAP"], unit: "mmHg" },
    ],
    compute: (x) => {
      const t = pos(x.tapse), s = pos(x.spap);
      const r = ok(t, s) ? t! / s! : undefined;
      const verdicts: Verdict[] = [];
      if (t !== undefined)
        verdicts.push(t < 17
          ? v("moderate", `TAPSE ${f(t, 0).tr} mm: RV sistolik fonksiyonu azalmış (< 17)`, `TAPSE ${f(t, 0).en} mm: reduced RV systolic function (< 17)`)
          : v("normal", `TAPSE ${f(t, 0).tr} mm: normal (≥ 17)`, `TAPSE ${f(t, 0).en} mm: normal (≥ 17)`));
      if (r !== undefined)
        verdicts.push(r < 0.55
          ? v("moderate", `TAPSE/sPAP ${f(r, 2).tr} mm/mmHg < 0,55: RV–PA eşleşmesi bozulmuş, ek PH bulgusu`, `TAPSE/sPAP ${f(r, 2).en} mm/mmHg < 0.55: impaired RV–PA coupling, additional PH sign`)
          : v("normal", `TAPSE/sPAP ${f(r, 2).tr} mm/mmHg ≥ 0,55`, `TAPSE/sPAP ${f(r, 2).en} mm/mmHg ≥ 0.55`));
      return { outs: [{ label: ["TAPSE/sPAP", "TAPSE/sPAP"], value: r, unit: "mm/mmHg", digits: 2 }], verdicts };
    },
    formula: ["TAPSE (mm) / sPAP (mmHg)"],
    refs: ["Humbert M ve ark. Eur Heart J 2022;43:3618-3731.", "Rudski LG ve ark. J Am Soc Echocardiogr 2010;23:685-713."],
  },
  {
    id: "rv-fac",
    cat: "sag",
    title: ["RV fraksiyonel alan değişimi (FAC)", "RV fractional area change (FAC)"],
    fields: [
      { id: "eda", label: ["RV diyastol sonu alan", "RV end-diastolic area"], unit: "cm²" },
      { id: "esa", label: ["RV sistol sonu alan", "RV end-systolic area"], unit: "cm²" },
    ],
    compute: (x) => {
      const d = pos(x.eda), s = pos(x.esa);
      const fac = ok(d, s) ? ((d! - s!) / d!) * 100 : undefined;
      const verdicts: Verdict[] = [];
      if (fac !== undefined)
        verdicts.push(fac < 35
          ? v("moderate", `FAC %${f(fac, 0).tr}: azalmış (< %35)`, `FAC ${f(fac, 0).en}%: reduced (< 35%)`)
          : v("normal", `FAC %${f(fac, 0).tr}: normal (≥ %35)`, `FAC ${f(fac, 0).en}%: normal (≥ 35%)`));
      return { outs: [{ label: ["RV FAC", "RV FAC"], value: fac, unit: "%", digits: 0 }], verdicts };
    },
    formula: ["FAC = (EDA − ESA) / EDA × 100"],
    refs: ["Lang RM ve ark. J Am Soc Echocardiogr 2015;28:1-39."],
  },
  {
    id: "rv-mpi",
    cat: "sag",
    title: ["RV miyokardiyal performans indeksi (Tei)", "RV myocardial performance index (Tei)"],
    fields: [
      { id: "m", label: ["Yöntem", "Method"], options: [
        { v: "pw", label: ["Pulsed Doppler", "Pulsed Doppler"] },
        { v: "tdi", label: ["Doku Doppler", "Tissue Doppler"] },
      ] },
      { id: "a", label: ["Triküspit kapanma–açılma süresi (TCO)", "Tricuspid closure–opening time (TCO)"], unit: "ms" },
      { id: "b", label: ["RV ejeksiyon süresi (ET)", "RV ejection time (ET)"], unit: "ms" },
    ],
    compute: (x) => {
      const a = pos(x.a), b = pos(x.b);
      const mpi = ok(a, b) ? (a! - b!) / b! : undefined;
      const lim = x.m === "tdi" ? 0.54 : 0.43;
      const verdicts: Verdict[] = [];
      if (mpi !== undefined)
        verdicts.push(mpi > lim
          ? v("moderate", `MPI ${f(mpi, 2).tr}: RV disfonksiyonu (> ${f(lim, 2).tr})`, `MPI ${f(mpi, 2).en}: RV dysfunction (> ${f(lim, 2).en})`)
          : v("normal", `MPI ${f(mpi, 2).tr}: normal (≤ ${f(lim, 2).tr})`, `MPI ${f(mpi, 2).en}: normal (≤ ${f(lim, 2).en})`));
      return { outs: [{ label: ["RV MPI", "RV MPI"], value: mpi, digits: 2 }], verdicts };
    },
    formula: ["MPI = (TCO − ET) / ET = (IVCT + IVRT) / ET"],
    refs: ["Lang RM ve ark. J Am Soc Echocardiogr 2015;28:1-39.", "Rudski LG ve ark. J Am Soc Echocardiogr 2010;23:685-713."],
  },

  // ===== Aort ve pulmoner kapak =====
  {
    id: "as-sureklilik",
    cat: "aort",
    title: ["Aort darlığı: AVA (süreklilik denklemi)", "Aortic stenosis: AVA (continuity equation)"],
    fields: [
      LVOTD,
      LVOTVTI,
      { id: "avvti", label: ["Aort kapak VTI", "Aortic valve VTI"], unit: "cm" },
      { id: "vmax", label: ["Aort kapak tepe hız", "Aortic valve peak velocity"], unit: "m/s", optional: true },
      { id: "mg", label: ["Ortalama gradyan", "Mean gradient"], unit: "mmHg", optional: true },
      BSA,
    ],
    compute: (x) => {
      const d = pos(x.lvotd), lv = pos(x.lvotvti), av = pos(x.avvti), vmax = pos(x.vmax), mg = pos(x.mg), bsa = pos(x.bsa);
      const area = d ? areaFromMm(d) : undefined;
      const ava = ok(area, lv, av) ? (area! * lv!) / av! : undefined;
      const avai = ava !== undefined && bsa ? ava / bsa : undefined;
      const dvi = ok(lv, av) ? lv! / av! : undefined;
      const pg = vmax ? 4 * vmax * vmax : undefined;
      const svi = area !== undefined && lv && bsa ? (area * lv) / bsa : undefined;
      const verdicts: Verdict[] = [];
      if (ava !== undefined)
        verdicts.push(sevBy(ava, ["AVA", "AVA"], "cm²", 2, [
          { test: (y) => y > 1.5, level: "mild", tr: "hafif (> 1,5)", en: "mild (> 1.5)" },
          { test: (y) => y >= 1.0, level: "moderate", tr: "orta (1,0–1,5)", en: "moderate (1.0–1.5)" },
          { test: () => true, level: "severe", tr: "ciddi (< 1,0)", en: "severe (< 1.0)" },
        ]));
      if (avai !== undefined && avai < 0.6) verdicts.push(v("severe", `AVAi ${f(avai, 2).tr} cm²/m²: ciddi (< 0,6)`, `AVAi ${f(avai, 2).en} cm²/m²: severe (< 0.6)`));
      if (dvi !== undefined && dvi < 0.25) verdicts.push(v("severe", `DVI ${f(dvi, 2).tr}: ciddi (< 0,25)`, `DVI ${f(dvi, 2).en}: severe (< 0.25)`));
      if (vmax !== undefined)
        verdicts.push(sevBy(vmax, ["Vmax", "Vmax"], "m/s", 1, [
          { test: (y) => y < 2.6, level: "normal", tr: "aort skleroz / darlık yok (< 2,6)", en: "aortic sclerosis / no stenosis (< 2.6)" },
          { test: (y) => y < 3, level: "mild", tr: "hafif (2,6–2,9)", en: "mild (2.6–2.9)" },
          { test: (y) => y < 4, level: "moderate", tr: "orta (3,0–3,9)", en: "moderate (3.0–3.9)" },
          { test: () => true, level: "severe", tr: "ciddi (≥ 4,0)", en: "severe (≥ 4.0)" },
        ]));
      if (mg !== undefined)
        verdicts.push(sevBy(mg, ["Ortalama gradyan", "Mean gradient"], "mmHg", 0, [
          { test: (y) => y < 20, level: "mild", tr: "hafif (< 20)", en: "mild (< 20)" },
          { test: (y) => y < 40, level: "moderate", tr: "orta (20–39)", en: "moderate (20–39)" },
          { test: () => true, level: "severe", tr: "ciddi (≥ 40)", en: "severe (≥ 40)" },
        ]));
      if (ava !== undefined && ava < 1 && mg !== undefined && mg < 40) {
        const flow = svi !== undefined ? (svi < 35 ? ["düşük akım", "low flow"] : ["normal akım", "normal flow"]) : ["akım bilinmiyor (VYA girin)", "flow unknown (enter BSA)"];
        verdicts.push(v("info", `Uyumsuz düşük gradyanlı AS (${flow[0]}): ölçümleri doğrulayın; EF düşükse dobutamin stres eko, değilse BT aort kapak kalsiyum skoru.`, `Discordant low-gradient AS (${flow[1]}): verify measurements; dobutamine stress echo if EF is reduced, otherwise CT aortic valve calcium score.`));
      }
      return {
        outs: [
          { label: ["AVA", "AVA"], value: ava, unit: "cm²", digits: 2 },
          { label: ["AVA indeksi", "AVA index"], value: avai, unit: "cm²/m²", digits: 2 },
          { label: ["DVI (LVOT VTI / AV VTI)", "DVI (LVOT VTI / AV VTI)"], value: dvi, digits: 2 },
          { label: ["Tepe gradyan", "Peak gradient"], value: pg, unit: "mmHg", digits: 0 },
          { label: ["Atım hacmi indeksi", "Stroke volume index"], value: svi, unit: "mL/m²", digits: 0 },
        ],
        verdicts,
      };
    },
    formula: [["AVA = π × (LVOT çapı / 2)² × LVOT VTI / AV VTI", "AVA = π × (LVOT diameter / 2)² × LVOT VTI / AV VTI"], "DVI = LVOT VTI / AV VTI", ["Tepe gradyan = 4 × Vmax²", "Peak gradient = 4 × Vmax²"]],
    refs: ["Baumgartner H ve ark. J Am Soc Echocardiogr 2017;30:372-392.", "Vahanian A ve ark. Eur Heart J 2022;43:561-632 (ESC/EACTS kapak)."],
  },
  {
    id: "avc",
    cat: "aort",
    title: ["Aort kapak kalsiyum skoru (BT)", "Aortic valve calcium score (CT)"],
    fields: [
      SEX,
      { id: "valve", label: ["Kapak", "Valve"], options: [
        { v: "tri", label: ["Triküspit", "Tricuspid"] },
        { v: "bav", label: ["Biküspit", "Bicuspid"] },
      ] },
      { id: "avc", label: ["Kalsiyum skoru", "Calcium score"], unit: "AU" },
    ],
    compute: (x) => {
      const s = pos(x.avc);
      const male = x.sex !== "f";
      const verdicts: Verdict[] = [];
      if (s !== undefined) {
        const n = f(s, 0);
        if (x.valve === "bav") {
          const [sev, mod] = male ? [3057, 1226] : [1326, 447];
          if (s >= sev) verdicts.push(v("severe", `${n.tr} AU: ciddi AS lehine (biküspit, ${male ? "erkek" : "kadın"} ≥ ${sev})`, `${n.en} AU: favours severe AS (bicuspid, ${male ? "male" : "female"} ≥ ${sev})`));
          else if (s >= mod) verdicts.push(v("moderate", `${n.tr} AU: orta AS düzeyinde (${mod}–${sev - 1})`, `${n.en} AU: moderate AS range (${mod}–${sev - 1})`));
          else verdicts.push(v("mild", `${n.tr} AU: hafif AS düzeyinde (< ${mod})`, `${n.en} AU: mild AS range (< ${mod})`));
          if (male && s >= 2000 && s < 3057)
            verdicts.push(v("info", "Triküspit eşiği (2000 AU) biküspit kapakta erkekte ciddiyeti abartabilir.", "The tricuspid threshold (2000 AU) may overstate severity in men with a bicuspid valve."));
        } else {
          const [high, likely, unlikely] = male ? [3000, 2000, 1600] : [1600, 1200, 800];
          if (s >= high) verdicts.push(v("severe", `${n.tr} AU: ciddi AS olasılığı çok yüksek (≥ ${high})`, `${n.en} AU: severe AS highly likely (≥ ${high})`));
          else if (s >= likely) verdicts.push(v("severe", `${n.tr} AU: ciddi AS olası (≥ ${likely})`, `${n.en} AU: severe AS likely (≥ ${likely})`));
          else if (s >= unlikely) verdicts.push(v("moderate", `${n.tr} AU: belirsiz bölge (${unlikely}–${likely - 1})`, `${n.en} AU: indeterminate (${unlikely}–${likely - 1})`));
          else verdicts.push(v("mild", `${n.tr} AU: ciddi AS olası değil (< ${unlikely})`, `${n.en} AU: severe AS unlikely (< ${unlikely})`));
        }
      }
      return { outs: [], verdicts };
    },
    formula: [["Agatston skoru, kontrastsız BT", "Agatston score, non-contrast CT"]],
    note: ["Uyumsuz (düşük gradyanlı) AS'de ciddiyeti netleştirmek için kullanılır.", "Used to clarify severity in discordant (low-gradient) AS."],
    refs: ["Vahanian A ve ark. Eur Heart J 2022;43:561-632.", "Ye Z ve ark. JACC Cardiovasc Imaging 2026. doi:10.1016/j.jcmg.2026.09.022 (biküspit eşikleri)."],
  },
  {
    id: "zva",
    cat: "aort",
    title: ["Valvüloarteriyel empedans (Zva)", "Valvulo-arterial impedance (Zva)"],
    fields: [
      { id: "sbp", label: ["Sistolik kan basıncı", "Systolic blood pressure"], unit: "mmHg" },
      { id: "mg", label: ["AV ortalama gradyan", "AV mean gradient"], unit: "mmHg" },
      { id: "svi", label: ["Atım hacmi indeksi", "Stroke volume index"], unit: "mL/m²" },
    ],
    compute: (x) => {
      const sbp = pos(x.sbp), mg = pos(x.mg), svi = pos(x.svi);
      const z = ok(sbp, mg, svi) ? (sbp! + mg!) / svi! : undefined;
      const verdicts: Verdict[] = [];
      if (z !== undefined)
        verdicts.push(z >= 3.5
          ? v("severe", `Zva ${f(z, 1).tr}: yüksek global LV yükü (≥ 3,5), kötü prognoz`, `Zva ${f(z, 1).en}: high global LV load (≥ 3.5), poor prognosis`)
          : v("normal", `Zva ${f(z, 1).tr}: < 3,5`, `Zva ${f(z, 1).en}: < 3.5`));
      return { outs: [{ label: ["Zva", "Zva"], value: z, unit: "mmHg/mL/m²", digits: 1 }], verdicts };
    },
    formula: [["Zva = (SKB + ortalama gradyan) / SVi", "Zva = (SBP + mean gradient) / SVi"]],
    refs: ["Hachicha Z ve ark. J Am Coll Cardiol 2009;54:1003-11."],
  },
  {
    id: "ar-pht",
    cat: "aort",
    title: ["Aort yetersizliği: basınç yarılanma zamanı", "Aortic regurgitation: pressure half-time"],
    fields: [{ id: "pht", label: ["AY PHT", "AR PHT"], unit: "ms" }],
    compute: (x) => {
      const p = pos(x.pht);
      const verdicts: Verdict[] = [];
      if (p !== undefined)
        verdicts.push(sevBy(p, ["PHT", "PHT"], "ms", 0, [
          { test: (y) => y > 500, level: "mild", tr: "hafif AY lehine (> 500)", en: "favours mild AR (> 500)" },
          { test: (y) => y >= 200, level: "moderate", tr: "orta (200–500)", en: "moderate (200–500)" },
          { test: () => true, level: "severe", tr: "ciddi AY lehine (< 200)", en: "favours severe AR (< 200)" },
        ]));
      return { outs: [], verdicts };
    },
    formula: [["CW Doppler AY sinyalinde basıncın yarıya inme süresi", "Time for the pressure to halve on the CW Doppler AR signal"]],
    note: ["LV diyastolik basıncı ve vazodilatörlerden etkilenir; tek başına kullanılmaz.", "Affected by LV diastolic pressure and vasodilators; not to be used alone."],
    refs: ["Zoghbi WA ve ark. J Am Soc Echocardiogr 2017;30:303-371."],
  },
  {
    id: "ps",
    cat: "aort",
    title: ["Pulmoner darlık", "Pulmonary stenosis"],
    fields: [{ id: "v", label: ["Pulmoner tepe hız", "Peak pulmonary velocity"], unit: "m/s" }],
    compute: (x) => {
      const vel = pos(x.v);
      const g = vel ? 4 * vel * vel : undefined;
      const verdicts: Verdict[] = [];
      if (vel !== undefined)
        verdicts.push(sevBy(vel, ["Vmax", "Vmax"], "m/s", 1, [
          { test: (y) => y < 3, level: "mild", tr: "hafif (< 3; gradyan < 36 mmHg)", en: "mild (< 3; gradient < 36 mmHg)" },
          { test: (y) => y <= 4, level: "moderate", tr: "orta (3–4; 36–64 mmHg)", en: "moderate (3–4; 36–64 mmHg)" },
          { test: () => true, level: "severe", tr: "ciddi (> 4; > 64 mmHg)", en: "severe (> 4; > 64 mmHg)" },
        ]));
      return { outs: [{ label: ["Tepe gradyan", "Peak gradient"], value: g, unit: "mmHg", digits: 0 }], verdicts };
    },
    formula: ["ΔP = 4 × V²"],
    refs: ["Baumgartner H ve ark. J Am Soc Echocardiogr 2009;22:1-23."],
  },

  // ===== Mitral =====
  {
    id: "ms-pht",
    cat: "mitral",
    title: ["Mitral darlık: MVA (PHT)", "Mitral stenosis: MVA (PHT)"],
    fields: [
      { id: "pht", label: ["Mitral PHT", "Mitral PHT"], unit: "ms" },
      { id: "mg", label: ["Ortalama gradyan", "Mean gradient"], unit: "mmHg", optional: true },
    ],
    compute: (x) => {
      const p = pos(x.pht), mg = pos(x.mg);
      const mva = p ? 220 / p : undefined;
      const verdicts: Verdict[] = [];
      if (mva !== undefined)
        verdicts.push(sevBy(mva, ["MVA", "MVA"], "cm²", 2, [
          { test: (y) => y > 1.5, level: "mild", tr: "hafif (> 1,5)", en: "mild (> 1.5)" },
          { test: (y) => y >= 1.0, level: "moderate", tr: "orta (1,0–1,5); ESC'ye göre ≤ 1,5 klinik olarak anlamlı", en: "moderate (1.0–1.5); ≤ 1.5 is clinically significant per ESC" },
          { test: () => true, level: "severe", tr: "ciddi (< 1,0)", en: "severe (< 1.0)" },
        ]));
      if (mg !== undefined)
        verdicts.push(sevBy(mg, ["Ortalama gradyan", "Mean gradient"], "mmHg", 0, [
          { test: (y) => y < 5, level: "mild", tr: "hafif (< 5)", en: "mild (< 5)" },
          { test: (y) => y <= 10, level: "moderate", tr: "orta (5–10)", en: "moderate (5–10)" },
          { test: () => true, level: "severe", tr: "ciddi (> 10); kalp hızına bağlıdır", en: "severe (> 10); heart-rate dependent" },
        ]));
      return { outs: [{ label: ["MVA", "MVA"], value: mva, unit: "cm²", digits: 2 }], verdicts };
    },
    formula: ["MVA = 220 / PHT"],
    note: ["PBMV sonrası ilk 72 saatte, belirgin AY'de ve LV kompliyansı bozukken güvenilir değildir.", "Unreliable in the first 72 h after PBMV, with significant AR, and with abnormal LV compliance."],
    refs: ["Baumgartner H ve ark. J Am Soc Echocardiogr 2009;22:1-23.", "Hatle L ve ark. Circulation 1979;60:1096-104."],
  },
  {
    id: "ms-sureklilik",
    cat: "mitral",
    title: ["Mitral darlık: MVA (süreklilik denklemi)", "Mitral stenosis: MVA (continuity equation)"],
    fields: [LVOTD, LVOTVTI, { id: "mvvti", label: ["Mitral VTI (CW)", "Mitral VTI (CW)"], unit: "cm" }],
    compute: (x) => {
      const d = pos(x.lvotd), lv = pos(x.lvotvti), mv = pos(x.mvvti);
      const mva = ok(d, lv, mv) ? (areaFromMm(d!) * lv!) / mv! : undefined;
      const verdicts: Verdict[] = [];
      if (mva !== undefined)
        verdicts.push(sevBy(mva, ["MVA", "MVA"], "cm²", 2, [
          { test: (y) => y > 1.5, level: "mild", tr: "hafif (> 1,5)", en: "mild (> 1.5)" },
          { test: (y) => y >= 1.0, level: "moderate", tr: "orta (1,0–1,5)", en: "moderate (1.0–1.5)" },
          { test: () => true, level: "severe", tr: "ciddi (< 1,0)", en: "severe (< 1.0)" },
        ]));
      return { outs: [{ label: ["MVA", "MVA"], value: mva, unit: "cm²", digits: 2 }], verdicts };
    },
    formula: [["MVA = π × (LVOT çapı / 2)² × LVOT VTI / mitral VTI", "MVA = π × (LVOT diameter / 2)² × LVOT VTI / mitral VTI"]],
    note: ["Belirgin MY veya AY varsa kullanılmaz.", "Not valid with significant MR or AR."],
    refs: ["Baumgartner H ve ark. J Am Soc Echocardiogr 2009;22:1-23."],
  },
  {
    id: "wilkins",
    cat: "mitral",
    title: ["Wilkins skoru (PBMV uygunluğu)", "Wilkins score (PBMV suitability)"],
    fields: [
      { id: "mob", label: ["Yaprakçık hareketliliği", "Leaflet mobility"], options: [
        { v: "1", label: ["1: yalnız uçlar kısıtlı, çok hareketli", "1: highly mobile, only tips restricted"] },
        { v: "2", label: ["2: orta ve taban normal hareketli", "2: mid and base normal mobility"] },
        { v: "3", label: ["3: diyastolde öne hareket, çoğunlukla tabandan", "3: forward movement in diastole, mainly from base"] },
        { v: "4", label: ["4: diyastolde öne hareket yok/çok az", "4: no or minimal forward movement in diastole"] },
      ] },
      { id: "thick", label: ["Yaprakçık kalınlaşması", "Leaflet thickening"], options: [
        { v: "1", label: ["1: neredeyse normal (4–5 mm)", "1: near normal (4–5 mm)"] },
        { v: "2", label: ["2: orta normal, kenarlar kalın (5–8 mm)", "2: mid normal, margins thickened (5–8 mm)"] },
        { v: "3", label: ["3: tüm yaprakçık kalın (5–8 mm)", "3: whole leaflet thickened (5–8 mm)"] },
        { v: "4", label: ["4: tüm yaprakçık belirgin kalın (> 8–10 mm)", "4: marked thickening of whole leaflet (> 8–10 mm)"] },
      ] },
      { id: "calc", label: ["Kalsifikasyon", "Calcification"], options: [
        { v: "1", label: ["1: tek parlak alan", "1: single area of increased brightness"] },
        { v: "2", label: ["2: kenarlarda dağınık parlak alanlar", "2: scattered bright areas at margins"] },
        { v: "3", label: ["3: yaprakçık ortasına uzanan parlaklık", "3: brightness extending into mid-leaflet"] },
        { v: "4", label: ["4: yaprakçığın büyük kısmında yaygın", "4: extensive throughout most of leaflet"] },
      ] },
      { id: "sub", label: ["Subvalvüler kalınlaşma", "Subvalvular thickening"], options: [
        { v: "1", label: ["1: kordalarda hafif, kapağın hemen altında", "1: minimal, just below the leaflets"] },
        { v: "2", label: ["2: kordaların proksimal üçte biri", "2: up to one third of chordal length"] },
        { v: "3", label: ["3: kordaların distal üçte birine kadar", "3: extending to distal third of chords"] },
        { v: "4", label: ["4: tüm kordalarda yaygın kalınlaşma ve kısalma", "4: extensive thickening and shortening of all chords"] },
      ] },
    ],
    compute: (x) => {
      const total = ["mob", "thick", "calc", "sub"].reduce((s, k) => s + (num(x[k]) ?? 1), 0);
      const verdicts = [total <= 8
        ? v("normal", `Toplam ${total}: PBMV için uygun morfoloji (≤ 8)`, `Total ${total}: morphology suitable for PBMV (≤ 8)`)
        : v("moderate", `Toplam ${total}: PBMV sonucu daha az olumlu (> 8); klinik ve diğer bulgularla birlikte değerlendirin`, `Total ${total}: less favourable PBMV outcome (> 8); weigh with clinical and other findings`)];
      return { outs: [{ label: ["Wilkins skoru", "Wilkins score"], value: total, digits: 0 }], verdicts };
    },
    formula: [["Hareketlilik + kalınlaşma + kalsifikasyon + subvalvüler tutulum (her biri 1–4)", "Mobility + thickening + calcification + subvalvular involvement (each 1–4)"]],
    note: ["Komissüral kalsifikasyon ve MY derecesi ayrıca değerlendirilmelidir.", "Commissural calcification and MR severity must be assessed separately."],
    refs: ["Wilkins GT ve ark. Br Heart J 1988;60:299-308."],
  },
  {
    id: "pisa-my",
    cat: "mitral",
    title: ["Mitral yetersizliği: PISA (EROA, RVol)", "Mitral regurgitation: PISA (EROA, RVol)"],
    fields: [
      { id: "r", label: ["PISA yarıçapı", "PISA radius"], unit: "mm" },
      { id: "va", label: ["Aliasing hızı", "Aliasing velocity"], unit: "cm/s" },
      { id: "vmax", label: ["MY tepe hız", "Peak MR velocity"], unit: "m/s" },
      { id: "vti", label: ["MY VTI", "MR VTI"], unit: "cm", optional: true },
    ],
    compute: pisa("mr"),
    formula: [["Akım = 2π × r² × Va", "Flow = 2π × r² × Va"], ["EROA = akım / Vmax", "EROA = flow / Vmax"], "RVol = EROA × VTI"],
    note: ["Eşikler primer MY içindir; sekonder MY'de EROA ≥ 0,20 cm² / RVol ≥ 30 mL kötü prognozla ilişkilidir ve kresent orifiste PISA ciddiyeti düşük gösterebilir.", "Thresholds are for primary MR; in secondary MR EROA ≥ 0.20 cm² / RVol ≥ 30 mL carries poor prognosis and PISA may underestimate a crescent-shaped orifice."],
    refs: ["Zoghbi WA ve ark. J Am Soc Echocardiogr 2017;30:303-371.", "Vahanian A ve ark. Eur Heart J 2022;43:561-632."],
  },
  {
    id: "volumetrik",
    cat: "mitral",
    title: ["Regürjitan hacim ve fraksiyon (volumetrik)", "Regurgitant volume and fraction (volumetric)"],
    fields: [
      { id: "valve", label: ["Kapak", "Valve"], options: [
        { v: "mr", label: ["Mitral yetersizliği", "Mitral regurgitation"] },
        { v: "ar", label: ["Aort yetersizliği", "Aortic regurgitation"] },
      ] },
      { id: "mvd", label: ["Mitral anulus çapı", "Mitral annulus diameter"], unit: "mm" },
      { id: "mvvti", label: ["Mitral anulus VTI (PW)", "Mitral annulus VTI (PW)"], unit: "cm" },
      LVOTD,
      LVOTVTI,
    ],
    compute: (x) => {
      const md = pos(x.mvd), mv = pos(x.mvvti), ld = pos(x.lvotd), lv = pos(x.lvotvti);
      const svm = ok(md, mv) ? areaFromMm(md!) * mv! : undefined;
      const svl = ok(ld, lv) ? areaFromMm(ld!) * lv! : undefined;
      const ar = x.valve === "ar";
      const [big, small] = ar ? [svl, svm] : [svm, svl];
      const rvol = ok(big, small) ? big! - small! : undefined;
      const rf = rvol !== undefined && big ? (rvol / big) * 100 : undefined;
      const verdicts: Verdict[] = [];
      if (rvol !== undefined && rvol <= 0)
        verdicts.push(v("info", "Hesaplanan hacim ≤ 0: ölçümleri kontrol edin.", "Calculated volume ≤ 0: check the measurements."));
      else {
        if (rvol !== undefined) verdicts.push(rvolVerdict(rvol, 30, 60));
        if (rf !== undefined)
          verdicts.push(sevBy(rf, ["RF", "RF"], "%", 0, [
            { test: (y) => y < 30, level: "mild", tr: "hafif (< %30)", en: "mild (< 30%)" },
            { test: (y) => y < 50, level: "moderate", tr: "orta (%30–49)", en: "moderate (30–49%)" },
            { test: () => true, level: "severe", tr: "ciddi (≥ %50)", en: "severe (≥ 50%)" },
          ]));
      }
      return {
        outs: [
          { label: ["Mitral atım hacmi", "Mitral stroke volume"], value: svm, unit: "mL", digits: 0 },
          { label: ["LVOT atım hacmi", "LVOT stroke volume"], value: svl, unit: "mL", digits: 0 },
          { label: ["Regürjitan hacim", "Regurgitant volume"], value: rvol, unit: "mL", digits: 0 },
          { label: ["Regürjitan fraksiyon", "Regurgitant fraction"], value: rf, unit: "%", digits: 0 },
        ],
        verdicts,
      };
    },
    formula: [["MY: RVol = SV(mitral) − SV(LVOT); AY: RVol = SV(LVOT) − SV(mitral)", "MR: RVol = SV(mitral) − SV(LVOT); AR: RVol = SV(LVOT) − SV(mitral)"], ["RF = RVol / SV(yetersiz kapak)", "RF = RVol / SV(regurgitant valve)"]],
    refs: ["Zoghbi WA ve ark. J Am Soc Echocardiogr 2017;30:303-371."],
  },
  {
    id: "vena-kontrakta",
    cat: "mitral",
    title: ["Vena kontrakta", "Vena contracta"],
    fields: [
      { id: "valve", label: ["Kapak", "Valve"], options: [
        { v: "mr", label: ["Mitral yetersizliği", "Mitral regurgitation"] },
        { v: "ar", label: ["Aort yetersizliği", "Aortic regurgitation"] },
        { v: "tr", label: ["Triküspit yetersizliği", "Tricuspid regurgitation"] },
      ] },
      { id: "vc", label: ["Vena kontrakta genişliği", "Vena contracta width"], unit: "mm" },
    ],
    compute: (x) => {
      const vc = pos(x.vc);
      const verdicts: Verdict[] = [];
      if (vc !== undefined) {
        const valve = x.valve ?? "mr";
        const bands: { test: (y: number) => boolean; level: Level; tr: string; en: string }[] = [
          { test: (y) => y < 3, level: "mild", tr: "hafif (< 3)", en: "mild (< 3)" },
          valve === "ar"
            ? { test: (y) => y <= 6, level: "moderate", tr: "orta (3–6)", en: "moderate (3–6)" }
            : { test: (y) => y < 7, level: "moderate", tr: "orta (3–6,9)", en: "moderate (3–6.9)" },
        ];
        if (valve === "tr") {
          bands.push({ test: (y) => y < 14, level: "severe", tr: "ciddi (7–13)", en: "severe (7–13)" });
          bands.push({ test: (y) => y < 21, level: "severe", tr: "masif (14–20)", en: "massive (14–20)" });
          bands.push({ test: () => true, level: "severe", tr: "torrensiyel (≥ 21)", en: "torrential (≥ 21)" });
        } else {
          bands.push({ test: () => true, level: "severe", tr: `ciddi (${valve === "ar" ? "> 6" : "≥ 7"})`, en: `severe (${valve === "ar" ? "> 6" : "≥ 7"})` });
        }
        verdicts.push(sevBy(vc, ["VC", "VC"], "mm", 1, bands));
      }
      return { outs: [], verdicts };
    },
    formula: [["Jetin en dar kısmının genişliği (zoom, Nyquist 50–70 cm/s)", "Width of the narrowest part of the jet (zoom, Nyquist 50–70 cm/s)"]],
    refs: ["Zoghbi WA ve ark. J Am Soc Echocardiogr 2017;30:303-371.", "Hahn RT, Zamorano JL. Eur Heart J Cardiovasc Imaging 2017;18:1342-3."],
  },

  // ===== Triküspit =====
  {
    id: "pisa-ty",
    cat: "trikuspit",
    title: ["Triküspit yetersizliği: PISA (EROA, RVol)", "Tricuspid regurgitation: PISA (EROA, RVol)"],
    fields: [
      { id: "r", label: ["PISA yarıçapı", "PISA radius"], unit: "mm" },
      { id: "va", label: ["Aliasing hızı", "Aliasing velocity"], unit: "cm/s" },
      { id: "vmax", label: ["TY tepe hız", "Peak TR velocity"], unit: "m/s" },
      { id: "vti", label: ["TY VTI", "TR VTI"], unit: "cm", optional: true },
    ],
    compute: pisa("tr"),
    formula: [["Akım = 2π × r² × Va", "Flow = 2π × r² × Va"], ["EROA = akım / Vmax", "EROA = flow / Vmax"], "RVol = EROA × VTI"],
    note: ["TY'de aliasing hızı 28–40 cm/s önerilir.", "An aliasing velocity of 28–40 cm/s is recommended for TR."],
    refs: ["Zoghbi WA ve ark. J Am Soc Echocardiogr 2017;30:303-371.", "Hahn RT, Zamorano JL. Eur Heart J Cardiovasc Imaging 2017;18:1342-3."],
  },
  {
    id: "pisa-ay",
    cat: "aort",
    title: ["Aort yetersizliği: PISA (EROA, RVol)", "Aortic regurgitation: PISA (EROA, RVol)"],
    fields: [
      { id: "r", label: ["PISA yarıçapı", "PISA radius"], unit: "mm" },
      { id: "va", label: ["Aliasing hızı", "Aliasing velocity"], unit: "cm/s" },
      { id: "vmax", label: ["AY tepe hız", "Peak AR velocity"], unit: "m/s" },
      { id: "vti", label: ["AY VTI", "AR VTI"], unit: "cm", optional: true },
    ],
    compute: pisa("ar"),
    formula: [["Akım = 2π × r² × Va", "Flow = 2π × r² × Va"], ["EROA = akım / Vmax", "EROA = flow / Vmax"], "RVol = EROA × VTI"],
    refs: ["Zoghbi WA ve ark. J Am Soc Echocardiogr 2017;30:303-371."],
  },

  // ===== Protez =====
  {
    id: "protez-aort",
    cat: "protez",
    title: ["Protez aort kapak: DVI, EOA, PPM", "Prosthetic aortic valve: DVI, EOA, PPM"],
    fields: [
      LVOTD,
      LVOTVTI,
      { id: "prvti", label: ["Protez VTI", "Prosthesis VTI"], unit: "cm" },
      { id: "at", label: ["Akselerasyon zamanı", "Acceleration time"], unit: "ms", optional: true },
      BSA,
      { id: "obese", label: ["VKİ", "BMI"], options: [
        { v: "n", label: ["< 30", "< 30"] },
        { v: "y", label: ["≥ 30", "≥ 30"] },
      ] },
    ],
    compute: (x) => {
      const d = pos(x.lvotd), lv = pos(x.lvotvti), pr = pos(x.prvti), at = pos(x.at), bsa = pos(x.bsa);
      const dvi = ok(lv, pr) ? lv! / pr! : undefined;
      const eoa = ok(d, lv, pr) ? (areaFromMm(d!) * lv!) / pr! : undefined;
      const eoai = eoa !== undefined && bsa ? eoa / bsa : undefined;
      const verdicts: Verdict[] = [];
      if (dvi !== undefined)
        verdicts.push(sevBy(dvi, ["DVI", "DVI"], "", 2, [
          { test: (y) => y >= 0.3, level: "normal", tr: "normal (≥ 0,30)", en: "normal (≥ 0.30)" },
          { test: (y) => y >= 0.25, level: "moderate", tr: "olası darlık (0,25–0,29)", en: "possible stenosis (0.25–0.29)" },
          { test: () => true, level: "severe", tr: "anlamlı darlık lehine (< 0,25)", en: "suggests significant stenosis (< 0.25)" },
        ]));
      if (at !== undefined)
        verdicts.push(sevBy(at, ["AT", "AT"], "ms", 0, [
          { test: (y) => y < 80, level: "normal", tr: "normal (< 80)", en: "normal (< 80)" },
          { test: (y) => y <= 100, level: "moderate", tr: "ara bölge (80–100)", en: "intermediate (80–100)" },
          { test: () => true, level: "severe", tr: "darlık lehine (> 100)", en: "suggests stenosis (> 100)" },
        ]));
      if (eoai !== undefined) {
        const [mod, sev] = x.obese === "y" ? [0.7, 0.55] : [0.85, 0.65];
        verdicts.push(sevBy(eoai, ["EOAi", "EOAi"], "cm²/m²", 2, [
          { test: (y) => y > mod, level: "normal", tr: `hasta-protez uyumsuzluğu yok (> ${f(mod, 2).tr})`, en: `no patient–prosthesis mismatch (> ${f(mod, 2).en})` },
          { test: (y) => y > sev, level: "moderate", tr: `orta hasta-protez uyumsuzluğu (${f(sev, 2).tr}–${f(mod, 2).tr})`, en: `moderate patient–prosthesis mismatch (${f(sev, 2).en}–${f(mod, 2).en})` },
          { test: () => true, level: "severe", tr: `ciddi hasta-protez uyumsuzluğu (≤ ${f(sev, 2).tr})`, en: `severe patient–prosthesis mismatch (≤ ${f(sev, 2).en})` },
        ]));
      }
      return {
        outs: [
          { label: ["DVI", "DVI"], value: dvi, digits: 2 },
          { label: ["EOA", "EOA"], value: eoa, unit: "cm²", digits: 2 },
          { label: ["EOA indeksi", "EOA index"], value: eoai, unit: "cm²/m²", digits: 2 },
        ],
        verdicts,
      };
    },
    formula: [["DVI = LVOT VTI / protez VTI", "DVI = LVOT VTI / prosthesis VTI"], ["EOA = π × (LVOT çapı / 2)² × LVOT VTI / protez VTI", "EOA = π × (LVOT diameter / 2)² × LVOT VTI / prosthesis VTI"], ["EOAi = EOA / VYA", "EOAi = EOA / BSA"]],
    refs: ["Zoghbi WA ve ark. J Am Soc Echocardiogr 2009;22:975-1014.", "Lancellotti P ve ark. Eur Heart J Cardiovasc Imaging 2016;17:589-590."],
  },
  {
    id: "protez-mitral",
    cat: "protez",
    title: ["Protez mitral kapak", "Prosthetic mitral valve"],
    fields: [
      { id: "prvti", label: ["Protez mitral VTI", "Prosthetic mitral VTI"], unit: "cm" },
      LVOTVTI,
      { id: "e", label: ["Tepe E hızı", "Peak E velocity"], unit: "m/s", optional: true },
      { id: "mg", label: ["Ortalama gradyan", "Mean gradient"], unit: "mmHg", optional: true },
      { id: "pht", label: ["PHT", "PHT"], unit: "ms", optional: true },
    ],
    compute: (x) => {
      const pr = pos(x.prvti), lv = pos(x.lvotvti), e = pos(x.e), mg = pos(x.mg), pht = pos(x.pht);
      const ratio = ok(pr, lv) ? pr! / lv! : undefined;
      const verdicts: Verdict[] = [];
      if (ratio !== undefined)
        verdicts.push(sevBy(ratio, ["VTI oranı", "VTI ratio"], "", 1, [
          { test: (y) => y < 2.2, level: "normal", tr: "normal (< 2,2)", en: "normal (< 2.2)" },
          { test: (y) => y <= 2.5, level: "moderate", tr: "olası darlık/yetersizlik (2,2–2,5)", en: "possible stenosis/regurgitation (2.2–2.5)" },
          { test: () => true, level: "severe", tr: "anlamlı darlık veya yetersizlik lehine (> 2,5)", en: "suggests significant stenosis or regurgitation (> 2.5)" },
        ]));
      if (e !== undefined)
        verdicts.push(sevBy(e, ["Tepe E", "Peak E"], "m/s", 1, [
          { test: (y) => y < 1.9, level: "normal", tr: "normal (< 1,9)", en: "normal (< 1.9)" },
          { test: (y) => y < 2.5, level: "moderate", tr: "ara bölge (1,9–2,5)", en: "intermediate (1.9–2.5)" },
          { test: () => true, level: "severe", tr: "darlık lehine (≥ 2,5)", en: "suggests stenosis (≥ 2.5)" },
        ]));
      if (mg !== undefined)
        verdicts.push(sevBy(mg, ["Ortalama gradyan", "Mean gradient"], "mmHg", 0, [
          { test: (y) => y <= 5, level: "normal", tr: "normal (≤ 5)", en: "normal (≤ 5)" },
          { test: (y) => y <= 10, level: "moderate", tr: "ara bölge (6–10)", en: "intermediate (6–10)" },
          { test: () => true, level: "severe", tr: "darlık lehine (> 10)", en: "suggests stenosis (> 10)" },
        ]));
      if (pht !== undefined)
        verdicts.push(sevBy(pht, ["PHT", "PHT"], "ms", 0, [
          { test: (y) => y < 130, level: "normal", tr: "normal (< 130)", en: "normal (< 130)" },
          { test: (y) => y <= 200, level: "moderate", tr: "ara bölge (130–200)", en: "intermediate (130–200)" },
          { test: () => true, level: "severe", tr: "darlık lehine (> 200)", en: "suggests stenosis (> 200)" },
        ]));
      return { outs: [{ label: ["VTI protez / VTI LVOT", "VTI prosthesis / VTI LVOT"], value: ratio, digits: 1 }], verdicts };
    },
    formula: [["DVI = protez mitral VTI / LVOT VTI", "DVI = prosthetic mitral VTI / LVOT VTI"]],
    refs: ["Zoghbi WA ve ark. J Am Soc Echocardiogr 2009;22:975-1014."],
  },
];

function rvolVerdict(rvol: number, mild: number, sev: number): Verdict {
  return sevBy(rvol, ["RVol", "RVol"], "mL", 0, [
    { test: (y) => y < mild, level: "mild", tr: `hafif (< ${mild})`, en: `mild (< ${mild})` },
    { test: (y) => y < sev, level: "moderate", tr: `orta (${mild}–${sev - 1})`, en: `moderate (${mild}–${sev - 1})` },
    { test: () => true, level: "severe", tr: `ciddi (≥ ${sev})`, en: `severe (≥ ${sev})` },
  ]);
}

function pisa(kind: "mr" | "ar" | "tr"): (x: Vals) => { outs: Out[]; verdicts: Verdict[] } {
  return (x: Vals) => {
    const r = pos(x.r), va = pos(x.va), vmax = pos(x.vmax), vti = pos(x.vti);
    // r: mm → cm, Va: cm/s, Vmax: m/s → cm/s
    const flow = ok(r, va) ? 2 * Math.PI * (r! / 10) ** 2 * va! : undefined;
    const eroa = flow !== undefined && vmax ? flow / (vmax * 100) : undefined;
    const rvol = eroa !== undefined && vti ? eroa * vti : undefined;
    const verdicts: Verdict[] = [];
    if (eroa !== undefined) {
      const bands =
        kind === "ar"
          ? [
              { test: (y: number) => y < 0.1, level: "mild" as Level, tr: "hafif (< 0,10)", en: "mild (< 0.10)" },
              { test: (y: number) => y < 0.3, level: "moderate" as Level, tr: "orta (0,10–0,29)", en: "moderate (0.10–0.29)" },
              { test: () => true, level: "severe" as Level, tr: "ciddi (≥ 0,30)", en: "severe (≥ 0.30)" },
            ]
          : kind === "tr"
            ? [
                { test: (y: number) => y < 0.2, level: "mild" as Level, tr: "hafif (< 0,20)", en: "mild (< 0.20)" },
                { test: (y: number) => y < 0.4, level: "moderate" as Level, tr: "orta (0,20–0,39)", en: "moderate (0.20–0.39)" },
                { test: (y: number) => y < 0.6, level: "severe" as Level, tr: "ciddi (0,40–0,59)", en: "severe (0.40–0.59)" },
                { test: (y: number) => y < 0.8, level: "severe" as Level, tr: "masif (0,60–0,79)", en: "massive (0.60–0.79)" },
                { test: () => true, level: "severe" as Level, tr: "torrensiyel (≥ 0,80)", en: "torrential (≥ 0.80)" },
              ]
            : [
                { test: (y: number) => y < 0.2, level: "mild" as Level, tr: "hafif (< 0,20)", en: "mild (< 0.20)" },
                { test: (y: number) => y < 0.3, level: "moderate" as Level, tr: "hafif-orta (0,20–0,29)", en: "mild-to-moderate (0.20–0.29)" },
                { test: (y: number) => y < 0.4, level: "moderate" as Level, tr: "orta-ciddi (0,30–0,39)", en: "moderate-to-severe (0.30–0.39)" },
                { test: () => true, level: "severe" as Level, tr: "ciddi (≥ 0,40)", en: "severe (≥ 0.40)" },
              ];
      verdicts.push(sevBy(eroa, ["EROA", "EROA"], "cm²", 2, bands));
    }
    if (rvol !== undefined) {
      if (kind === "tr") {
        verdicts.push(sevBy(rvol, ["RVol", "RVol"], "mL", 0, [
          { test: (y) => y < 30, level: "mild", tr: "hafif-orta (< 30)", en: "mild-to-moderate (< 30)" },
          { test: (y) => y < 45, level: "moderate", tr: "orta (30–44)", en: "moderate (30–44)" },
          { test: (y) => y < 60, level: "severe", tr: "ciddi (45–59)", en: "severe (45–59)" },
          { test: (y) => y < 75, level: "severe", tr: "masif (60–74)", en: "massive (60–74)" },
          { test: () => true, level: "severe", tr: "torrensiyel (≥ 75)", en: "torrential (≥ 75)" },
        ]));
      } else verdicts.push(rvolVerdict(rvol, 30, 60));
    }
    return {
      outs: [
        { label: ["Akım hızı", "Flow rate"], value: flow, unit: "mL/s", digits: 0 },
        { label: ["EROA", "EROA"], value: eroa, unit: "cm²", digits: 2 },
        { label: ["Regürjitan hacim", "Regurgitant volume"], value: rvol, unit: "mL", digits: 0 },
      ],
      verdicts,
    };
  };
}
