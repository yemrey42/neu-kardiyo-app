// Örnek içerik. Supabase bağlandığında bu veriler veritabanından okunacak
// (bkz. supabase/schema.sql). Şimdilik iskeletin görünmesi için statik tutuluyor.

export type NewsItem = {
  slug: string;
  title: string;
  date: string; // ISO
  summary: string;
  body: string;
  titleEn?: string;
  summaryEn?: string;
  bodyEn?: string;
  hidden?: boolean; // true: listelerde görünmez, sayfası yerinde durur
  links?: { href: string; label: string; labelEn?: string }[];
};

export const news: NewsItem[] = [
  {
    slug: "yeni-odalar-ve-simulatorler",
    title: "Eko Odası, Kateter Odası ve soru bankası yenilendi",
    date: "2026-12-19",
    summary: "Yeni oda tasarımları, genel EKO hesaplamalarıyla 3B Kalp, yenilenen simülatörler ve soru bankası. İngilizce dil eklendi.",
    body:
      "Eko Odası ve Kateter Odası yeni tasarımlarına kavuştu. 3B Kalp'e genel EKO hesaplamaları eklendi: sol ve sağ ventrikül, diyastolik fonksiyon, pulmoner hipertansiyon, aort, kardiyomiyopatiler, perikard ve hemodinami. Kateterizasyon simülatörü, hemodinami hesaplayıcısı ve transseptal ponksiyon simülasyonu yenilendi. Teorik Soru Bankası da yeni görünümüyle pratik, sınav ve seri modlarında kullanılabiliyor. Siteye İngilizce dil eklendi.",
    titleEn: "Echo Room, Cath Lab and question bank redesigned",
    summaryEn: "New room designs, a 3D Heart with general echo calculations, redesigned simulators and question bank. English language added.",
    bodyEn:
      "The Echo Room and Cath Lab have a new design. The 3D Heart now includes general echo calculations: left and right ventricle, diastolic function, pulmonary hypertension, aorta, cardiomyopathies, pericardium and haemodynamics. The catheterisation simulator, haemodynamics calculator and transseptal puncture simulation have been redesigned. The Theory Question Bank also has a new look, with practice, exam and streak modes. The site is now also available in English.",
    links: [
      { href: "/eko-odasi", label: "Eko Odası", labelEn: "Echo Room" },
      { href: "/kateter-odasi", label: "Kateter Odası", labelEn: "Cath Lab" },
      { href: "/asistan/soru-bankasi", label: "Teorik Soru Bankası", labelEn: "Theory Question Bank" },
    ],
  },
  {
    slug: "eko-odasi-3b-kalp-ve-hesaplama",
    title: "Eko Odası'na 3B kapak görselleri ve hesaplama araçları eklendi",
    date: "2026-12-16",
    summary: "Aort, mitral, triküspit ve pulmoner kapak ile şantların 3B anatomisi ve yeni ekokardiyografi hesaplayıcıları Eko Odası'nda.",
    body:
      "Eko Odası'na iki yeni bölüm ekledik. \"3B Kalp\" bölümünde aort, mitral, triküspit ve pulmoner kapakların ve şantların anatomisini üç boyutlu modeller üzerinde döndürerek inceleyebilir; aort, mitral ve şant için hesaplamaları adım adım yapabilirsiniz. \"Eko Hesaplayıcıları\" bölümünde ise güncel ASE/EACVI kılavuzlarına dayanan, günlük pratikte sık kullandığımız ölçüm ve hesaplamaları bir arada bulabilirsiniz. Geri bildirimlerinizi bekliyoruz.",
    titleEn: "3D valve visuals and calculation tools added to the Echo Room",
    summaryEn: "3D anatomy of the aortic, mitral, tricuspid and pulmonary valves and shunts, plus new echocardiography calculators, now in the Echo Room.",
    bodyEn:
      "We have added two new sections to the Echo Room. In \"3D Heart\" you can rotate and explore 3D models of the aortic, mitral, tricuspid and pulmonary valves and of shunts, and work through aortic, mitral and shunt calculations step by step. \"Echo Calculators\" brings together the measurements and calculations we use most in daily practice, based on current ASE/EACVI guidelines. We look forward to your feedback.",
    links: [
      { href: "/eko-odasi/3b-kalp", label: "3B Kalp", labelEn: "3D Heart" },
    ],
  },
  {
    slug: "web-sitemiz-yayinda",
    title: "Klinik web sitemiz yayında",
    date: "2026-11-27",
    summary: "Haberler, literatür, eğitim içerikleri ve soru bankası tek çatı altında.",
    body:
      "NEÜ Kardiyoloji Kliniği'nin web sitesi yayında. Klinik duyuruları, güncel literatür, Kateter Odası ve Eko Odası eğitim içerikleri ile soru bankası bu sitede yer alıyor.",
    titleEn: "Our clinic website is live",
    summaryEn: "News, literature, educational content and a question bank under one roof.",
    bodyEn:
      "The NEU Cardiology Clinic website is now live. Clinic announcements, current literature, Cath Lab and Echo Room educational content and our question bank are all here.",
  },
  {
    slug: "anilar",
    title: "Kliniğimizden anılar",
    date: "2026-11-20",
    summary: "Anjiyo, servis, koroner yoğun bakım, ekokardiyografi, aritmi ve eğitimlerimizden kareler.",
    body: "Kliniğimizin anjiyo laboratuvarından, servisinden, koroner yoğun bakımından, ekokardiyografi ve aritmi laboratuvarlarından ve haftalık eğitim toplantılarından kareler.",
    titleEn: "Memories from our clinic",
    summaryEn: "Photos from our cath lab, ward, coronary care unit, echocardiography lab, arrhythmia lab and training sessions.",
    bodyEn: "Photos from our clinic's cath lab, ward, coronary care unit, echocardiography lab, arrhythmia lab and weekly training meetings.",
  },
];

export const visibleNews = news.filter((n) => !n.hidden);

export type LiteratureItem = {
  title: string;
  journal: string;
  date: string;
  topic: string;
  summary: string;
  url?: string;
};

export const literature: LiteratureItem[] = [
  {
    title: "Örnek: Kalp yetersizliği kılavuz güncellemesi",
    journal: "Kılavuz",
    date: "2026-11",
    topic: "Kalp yetersizliği",
    summary: "Klinik ekibin hazırladığı kısa özet ve 'pratiğimize etkisi' notu burada yer alacak.",
  },
  {
    title: "Örnek: İleti sistemi pacing (LBBAP) güncel veriler",
    journal: "Derleme",
    date: "2026-10",
    topic: "Elektrofizyoloji",
    summary: "Kliniğimizde yürüyen pacing çalışmasıyla ilişkili güncel yayınlar.",
  },
];

// Kateter Odası araçları. Simülasyonlar Streamlit uygulamasından taşındı (public/simulasyon/*.html).
// Diyastolik fonksiyon modülü Eko Odası'nda (app/[lang]/eko-odasi/diyastolik-fonksiyon).
export type EducationTool = {
  slug: string;
  title: string;
  kind: string;
  desc: string;
  file?: string;
  titleEn?: string;
  kindEn?: string;
  descEn?: string;
  fileEn?: string; // İngilizce kopyası varsa
  fullHeight?: boolean; // Ekran yüksekliğine göre yerleşen araç (ToolFrame)
};

export const educationTools: EducationTool[] = [
  {
    slug: "kateterizasyon",
    title: "Kateterizasyon Simülasyonu",
    kind: "Simülasyon",
    desc: "Sağ ve sol kalp kateterizasyonu: kateter pozisyonuna göre basınç dalgaları ve EKG.",
    file: "/simulasyon/kateterizasyon.html",
    fileEn: "/simulasyon/kateterizasyon-en.html",
    titleEn: "Catheterisation Simulation",
    kindEn: "Simulation",
    descEn: "Right and left heart catheterisation: pressure waveforms and ECG by catheter position.",
  },
  {
    slug: "transseptal-ponksiyon",
    title: "Transseptal Ponksiyon Simülasyonu",
    kind: "Simülasyon",
    desc: "Floroskopi ve TEE eş zamanlı: kılıfı çekme, iğneyi çevirme, çadırlanma ve ponksiyon.",
    file: "/simulasyon/transseptal.html",
    titleEn: "Transseptal Puncture Simulation",
    kindEn: "Simulation",
    descEn: "Simultaneous fluoroscopy and TEE: sheath pull-back, needle rotation, tenting and puncture.",
    fileEn: "/simulasyon/transseptal-en.html",
  },
  {
    slug: "hemodinami",
    title: "Kateter Hemodinami Hesaplayıcı",
    kind: "Hesaplayıcı",
    desc: "Fick / termodilüsyon debi, dirençler, şant ve kapak alanı; değerler kalp çizimi üzerinde.",
    file: "/simulasyon/hemodinami.html",
    fileEn: "/simulasyon/hemodinami-en.html",
    titleEn: "Catheter Haemodynamics Calculator",
    kindEn: "Calculator",
    descEn: "Fick / thermodilution cardiac output, resistances, shunt and valve area, shown on a heart diagram.",
  },
];

// Eko Odası (üst menüde ayrı başlık): teorik görüntüleme modülleri (public/moduller/*.html; genetik-kmp, artefakt-atlasi ve sag-kalp şifreli, bkz. lib/gizliModul.ts).
export const imagingModules: EducationTool[] = [
  {
    slug: "eko-raporlama",
    title: "Eko Raporlama Eğitimi",
    kind: "Teorik modül",
    desc: "ASE 2025'e göre standart eko raporu: algoritmalar, terimler, aciliyet ve örnek raporlar.",
    file: "/moduller/eko-raporlama.html",
    fileEn: "/moduller/eko-raporlama-en.html",
    titleEn: "Echo Reporting Training",
    kindEn: "Theory module",
    descEn: "Standard echo report per ASE 2025: algorithms, terminology, urgency and sample reports.",
  },
  {
    slug: "genetik-kmp",
    title: "Genetik Kardiyomiyopatiler",
    kind: "Teorik modül",
    desc: "ASE 2026 kılavuzuna göre hastalık atlası, karşılaştırma, izlem ve aile taraması, HKM'de SCD riski, çekim rehberi ve vaka pratiği.",
    file: "/api/genetik-kmp",
    fileEn: "/api/genetik-kmp?d=en",
    titleEn: "Genetic Cardiomyopathies",
    kindEn: "Theory module",
    descEn: "Disease atlas per the ASE 2026 guideline, comparison, follow-up and family screening, SCD risk in HCM, acquisition guide and case practice.",
    fullHeight: true,
  },
  {
    slug: "artefakt-atlasi",
    title: "Eko Artefakt Atlası",
    kind: "Görüntü atlası",
    desc: "ASE 2026 artefakt kılavuzunun 45 şekli: her görüntüde ne görülür, klinik tuzak nedir, nasıl doğrulanır. Faydalı artefaktlar ve 16 soruluk vaka testi.",
    file: "/api/artefakt-atlasi",
    fileEn: "/api/artefakt-atlasi?d=en",
    titleEn: "Echo Artefact Atlas",
    kindEn: "Image atlas",
    descEn: "The 45 figures of the ASE 2026 artefact guideline: what each image shows, the clinical pitfall and how to confirm. Useful artefacts and a 16-question case test.",
    fullHeight: true,
  },
  {
    slug: "sag-kalp",
    title: "Sağ Kalp ve Pulmoner Hipertansiyon",
    kind: "Görüntü atlası",
    desc: "ASE 2025 sağ kalp kılavuzuna göre 44 görselli ölçüm atlası, referans değerler, hesaplayıcı, PH taraması ve 12 soruluk vaka testi.",
    file: "/api/sag-kalp",
    fileEn: "/api/sag-kalp?d=en",
    titleEn: "Right Heart and Pulmonary Hypertension",
    kindEn: "Image atlas",
    descEn: "Measurement atlas with 44 images per the ASE 2025 right heart guideline, reference values, calculator, PH screening and a 12-question case test.",
    fullHeight: true,
  },
];

// Soru şeması Streamlit soru bankasıyla aynı tutuldu:
// SoruID | Aktif | Kategori | Soru | A | B | C | D | E | Dogru | Aciklama | Kaynak
export type Study = {
  slug: string;
  title: string;
  area: string;
  summary: string;
  ethicsApprovalNo: string | null; // Opsiyonel; girilirse sayfada gösterilir ve her kayda yazılır
  status: "hazırlık" | "aktif" | "pasif" | "tamamlandı";
  titleEn?: string;
  areaEn?: string;
  summaryEn?: string;
};

// Streamlit'teki "NEÜ Klinik Çalışmalar" listesi
export const studies: Study[] = [
  {
    slug: "ivig-eko",
    title: "IVIG – Subklinik Kardiyak Etkilenme",
    area: "Ekokardiyografi",
    summary: "Düzenli IVIG alan, EF'si korunmuş hastalarda LV GLS ve LA rezervuar strain ile subklinik kardiyak disfonksiyon; immün disregülasyon ve enfeksiyon endikasyonu gruplarının karşılaştırması.",
    ethicsApprovalNo: null,
    status: "aktif",
    titleEn: "IVIG – Subclinical Cardiac Involvement",
    areaEn: "Echocardiography",
    summaryEn: "Subclinical cardiac dysfunction assessed by LV GLS and LA reservoir strain in patients with preserved EF on regular IVIG; comparison of immune dysregulation and infection indication groups.",
  },
  {
    slug: "h-type-ht",
    title: "H-Type HT Çalışması",
    area: "Hipertansiyon",
    summary: "H tipi hipertansiyon hastalarında klinik ve laboratuvar özelliklerin değerlendirilmesi.",
    ethicsApprovalNo: null,
    status: "aktif",
    titleEn: "H-Type Hypertension Study",
    areaEn: "Hypertension",
    summaryEn: "Evaluation of clinical and laboratory characteristics in patients with H-type hypertension.",
  },
  {
    slug: "av-blok-pacing",
    title: "AV tam blok – ileti sistemi pacing (LBBAP / HBP)",
    area: "Elektrofizyoloji",
    summary: "Tam AV blokta fizyolojik pacing yöntemlerinin kontrol grubuyla karşılaştırılması.",
    ethicsApprovalNo: null,
    status: "aktif",
    titleEn: "Complete AV block – conduction system pacing (LBBAP / HBP)",
    areaEn: "Electrophysiology",
    summaryEn: "Comparison of physiological pacing methods with a control group in complete AV block.",
  },
  {
    slug: "afmr-tee-gls",
    title: "AFMR – TEE ile LV-GLS",
    area: "Ekokardiyografi",
    summary: "Atriyal fonksiyonel mitral yetmezlikte TEE ve TTE ile LV-GLS karşılaştırması.",
    ethicsApprovalNo: null,
    status: "aktif",
    titleEn: "AFMR – LV-GLS by TEE",
    areaEn: "Echocardiography",
    summaryEn: "Comparison of LV-GLS by TEE and TTE in atrial functional mitral regurgitation.",
  },
  {
    slug: "kv-ablasyon-tee-gls",
    title: "Kardiyoversiyon-Ablasyon / TEE-GLS",
    area: "Elektrofizyoloji",
    summary: "Elektrik kardiyoversiyon ve ablasyon öncesi-sonrası GLS ve ritim sonuçları.",
    ethicsApprovalNo: null,
    status: "aktif",
    titleEn: "Cardioversion-Ablation / TEE-GLS",
    areaEn: "Electrophysiology",
    summaryEn: "GLS and rhythm outcomes before and after electrical cardioversion and ablation.",
  },
  {
    slug: "pbmv-rv-pa",
    title: "PBMV – RV-PA Coupling",
    area: "Yapısal kalp",
    summary: "Perkütan balon mitral valvüloplasti öncesi ve sonrası RV-PA eşleşmesi.",
    ethicsApprovalNo: null,
    status: "aktif",
    titleEn: "PBMV – RV-PA Coupling",
    areaEn: "Structural heart",
    summaryEn: "RV-PA coupling before and after percutaneous balloon mitral valvuloplasty.",
  },
];

export const academicTracking = [
  { title: "Özellikli Vakalar", desc: "Kliniğe ait ilginç olguların anonim kaydı.", titleEn: "Notable Cases", descEn: "Anonymised record of interesting cases from the clinic." },
  { title: "Case Report Takip", desc: "Olgu sunumlarının yazım ve gönderim durumu.", titleEn: "Case Report Tracking", descEn: "Writing and submission status of case reports." },
  { title: "Editöre Mektup Takip", desc: "Editöre mektupların hazırlık ve yayın durumu.", titleEn: "Letter to the Editor Tracking", descEn: "Preparation and publication status of letters to the editor." },
];

export const statusEn: Record<Study["status"], string> = {
  hazırlık: "in preparation",
  aktif: "active",
  pasif: "inactive",
  tamamlandı: "completed",
};
