/* Acil EKG vakaları ve kaba yaklaşım kartları. Tüm hastalar kurgusaldır. */
(function (g) {
  const N = EKG.NORMAL, KIR = "#d6283c", MAV = "#1f62d6", MOR = "#7a3fd1", TUR = "#c46a00";
  const T = (o) => Object.assign({}, N, o); // normalden türet
  const mk = (c, t, ...l) => Object.fromEntries(l.map((x) => [x, { c, t }]));
  const sinus = (hr, m, o = {}) => (x) => { const rr = 60 / hr, pr = o.pr || 0.16; for (let t = 0.32; t < x.dur + 0.4; t += rr * (1 + x.rnd(-0.012, 0.012))) { x.P(t - pr, { amp: o.amp, dep: o.dep, pr }); x.B(t, m); } };

  // --- QRS kalıpları
  const LBBB = {
    I: { c: [[-0.02, 0.018, 0.45], [0.03, 0.024, 0.75], [0.075, 0.016, 0.35]], j: -0.05, st: -0.08, t: -0.2 },
    II: { c: [[-0.01, 0.02, 0.35], [0.045, 0.024, 0.45]], j: -0.03, st: -0.04, t: -0.12 },
    V1: { c: [[-0.025, 0.009, 0.12], [0.03, 0.03, -1.25]], j: 0.15, st: 0.2, t: 0.45 }, V2: { c: [[-0.025, 0.009, 0.2], [0.03, 0.03, -1.6]], j: 0.22, st: 0.28, t: 0.6 },
    V3: { c: [[-0.025, 0.01, 0.25], [0.03, 0.03, -1.4]], j: 0.18, st: 0.24, t: 0.55 }, V4: { c: [[-0.02, 0.014, 0.45], [0.04, 0.028, -0.6]], j: 0.05, st: 0.06, t: 0.2 },
    V5: { c: [[-0.015, 0.018, 0.65], [0.045, 0.024, 0.7]], j: -0.06, st: -0.1, t: -0.25 }, V6: { c: [[-0.02, 0.018, 0.6], [0.035, 0.024, 0.75], [0.075, 0.014, 0.25]], j: -0.06, st: -0.1, t: -0.25 },
  };
  const RBBB = {
    I: { c: [[-0.02, 0.008, -0.05], [0, 0.011, 0.6], [0.06, 0.022, -0.28]], t: 0.18 }, II: { c: [[-0.02, 0.008, -0.06], [0, 0.011, 0.85], [0.058, 0.02, -0.25]], t: 0.24 },
    V1: { c: [[-0.012, 0.009, 0.22], [0.018, 0.011, -0.45], [0.065, 0.019, 0.85]], j: -0.04, st: -0.05, t: -0.28 }, V2: { c: [[-0.01, 0.01, 0.35], [0.022, 0.012, -0.7], [0.066, 0.018, 0.6]], j: -0.04, st: -0.04, t: -0.18 },
    V3: { c: [[0, 0.011, 0.6], [0.03, 0.013, -0.6], [0.068, 0.016, 0.15]], t: 0.2 }, V4: { c: [[-0.02, 0.008, -0.05], [0, 0.011, 1.1], [0.05, 0.022, -0.35]], t: 0.3 },
    V5: { c: [[-0.02, 0.008, -0.08], [0, 0.011, 1.05], [0.058, 0.022, -0.3]], t: 0.28 }, V6: { c: [[-0.02, 0.008, -0.08], [0, 0.011, 0.85], [0.06, 0.022, -0.28]], t: 0.22 },
  };
  const LVT = { // superior/sağ üst aks, V1 pozitif, V6 negatif: LV apikal-inferior çıkışlı monomorfik VT
    I: { c: [[0.01, 0.026, 0.25], [0.075, 0.026, -0.75]], t: 0.2 }, II: { c: [[0.0, 0.016, 0.18], [0.055, 0.036, -1.0]], st: 0.05, t: 0.35 },
    V1: { c: [[0.02, 0.026, 1.0], [0.085, 0.022, 0.55]], st: -0.05, t: -0.35 }, V2: { c: [[0.02, 0.028, 1.15], [0.09, 0.02, 0.2]], st: -0.05, t: -0.35 },
    V3: { c: [[0.012, 0.024, 0.85], [0.08, 0.026, -0.55]], t: 0.2 }, V4: { c: [[0.005, 0.02, 0.45], [0.066, 0.032, -1.0]], st: 0.05, t: 0.35 },
    V5: { c: [[0, 0.016, 0.25], [0.058, 0.034, -1.05]], st: 0.05, t: 0.38 }, V6: { c: [[0.045, 0.036, -0.95]], st: 0.05, t: 0.32 },
  };
  const PRE = { // tam/tama yakın pre-eksitasyon
    I: { c: [[-0.045, 0.028, 0.3], [0.01, 0.022, 0.65], [0.06, 0.02, 0.2]], st: -0.05, t: -0.15 }, II: { c: [[-0.045, 0.028, 0.35], [0.012, 0.022, 0.95], [0.06, 0.018, 0.2]], st: -0.05, t: -0.2 },
    V1: { c: [[-0.045, 0.028, 0.3], [0.015, 0.024, 0.75], [0.06, 0.02, 0.2]], st: -0.05, t: -0.3 }, V2: { c: [[-0.045, 0.028, 0.4], [0.015, 0.024, 1.15], [0.06, 0.02, 0.2]], st: -0.08, t: -0.35 },
    V3: { c: [[-0.045, 0.028, 0.45], [0.012, 0.024, 1.35]], st: -0.08, t: -0.35 }, V4: { c: [[-0.045, 0.028, 0.45], [0.012, 0.024, 1.4]], st: -0.08, t: -0.35 },
    V5: { c: [[-0.045, 0.028, 0.4], [0.01, 0.022, 1.15]], st: -0.06, t: -0.28 }, V6: { c: [[-0.045, 0.028, 0.35], [0.01, 0.022, 0.8]], st: -0.05, t: -0.2 },
  };
  const ESC = { ...RBBB, V1: { c: [[0, 0.02, 0.5], [0.06, 0.028, 0.75]], st: -0.05, t: -0.45 }, V2: { c: [[0, 0.02, 0.6], [0.06, 0.028, 0.45]], st: -0.05, t: -0.35 } };

  const grup = [
    { id: "gogus", ad: "Göğüs ağrısı", renk: "#ff7d86", ozet: "STEMI, STEMI eşdeğerleri ve taklitçiler" },
    { id: "genis", ad: "Geniş QRS taşikardi", renk: "#ffb45e", ozet: "Aksi kanıtlanana kadar VT" },
    { id: "dar", ad: "Dar QRS taşikardi", renk: "#7cc7ff", ozet: "SVT, flutter, AF" },
    { id: "yavas", ad: "Bradikardi ve bloklar", renk: "#b9a2ff", ozet: "Kime atropin, kime pil?" },
    { id: "gizli", ad: "Atlanınca öldürenler", renk: "#6ff0b0", ozet: "Hiperkalemi, PE, Brugada, uzun QT, tamponad" },
  ];

  const V = [];
  const vaka = (o) => V.push(o);

  // ============ GÖĞÜS AĞRISI ============
  vaka({ id: "ant", g: "gogus", h: "e58", yas: 58, c: "E", sikayet: "1 saattir göğsünde baskı var", klinik: "Sigara içiyor. Terliyor, ağrı sol kola yayılıyor.", hr: 96, ta: "135/85", spo: 96,
    ekg: { ritim: sinus(96, { L: T({ I: [-0.05, 0.6, -0.05, 0.08, 0.12, 0.25], II: [-0.05, 0.75, -0.1, -0.08, -0.1, 0.08], V1: [0, 0.12, -0.8, 0.15, 0.2, 0.3], V2: [0, 0.14, -0.9, 0.3, 0.42, 0.62], V3: [0, 0.22, -0.7, 0.36, 0.5, 0.75], V4: [-0.18, 0.65, -0.25, 0.28, 0.38, 0.65], V5: [-0.12, 0.85, -0.1, 0.14, 0.2, 0.42], V6: [-0.1, 0.8, -0.05, 0.04, 0.07, 0.25] }), qt: 0.35, tw: 0.04 }) },
    tani: "Anterior STEMI", dx: ["Anterior STEMI", "Akut perikardit", "Pulmoner emboli", "Erken repolarizasyon"],
    ilk: "Kateter ekibini ara: hemen primer PKG", act: ["Troponin sonucunu bekle", "Kateter ekibini ara: hemen primer PKG", "Önce toraks BT çek"],
    mark: { ...mk(KIR, "ST ↑", "V1", "V2", "V3", "V4", "V5"), ...mk(MAV, "ST ↓", "II", "III", "aVF") },
    bulgu: ["V1–V5'te ST elevasyonu: LAD bölgesi", "DII, DIII, aVF'de resiprokal ST çökmesi", "Resiprokal değişiklik STEMI lehine, perikardit aleyhine"],
    yol: ["ST elevasyonu en az 2 komşu derivasyonda mı? Evet.", "Bölgeyi adlandır: V1–V4(5) = anterior = LAD.", "Tanı EKG ile konur, troponin beklenmez.", "Primer PKG 120 dk içinde mümkünse kateter; değilse 10 dk içinde fibrinoliz."],
    tuzak: "İlk EKG normalse ağrı sürdükçe 15–30 dakikada bir tekrarla." });
  vaka({ id: "inf", g: "gogus", h: "e64", yas: 66, c: "E", sikayet: "Midem yanıyor, soğuk soğuk terliyorum", klinik: "Diyabetik. Bulantı var, nabız yavaş, boyun venleri dolgun.", hr: 56, ta: "92/60", spo: 97,
    ekg: { ritim: sinus(56, { L: T({ I: [-0.03, 0.5, -0.1, -0.1, -0.13, -0.08], II: [-0.14, 0.7, -0.05, 0.16, 0.22, 0.42], V1: [0, 0.18, -0.7, 0.1, 0.11, 0.12], V2: [0, 0.4, -1.0, -0.06, -0.06, 0.25], V3: [0, 0.7, -0.8, -0.04, -0.04, 0.3], V5: [-0.09, 1.1, -0.2, 0, 0.02, 0.3], V6: [-0.09, 0.9, -0.08, 0.04, 0.05, 0.25] }), qt: 0.41, tw: 0.045 }, { pr: 0.19 }) },
    ek: { baslik: "Sağ derivasyonlar çekildi", ad: ["V3R", "V4R", "V5R"], L: { V1: [0, 0.12, -0.45, 0.11, 0.12, 0.15], V2: [0, 0.1, -0.35, 0.15, 0.17, 0.2], V3: [0, 0.09, -0.28, 0.14, 0.15, 0.18] }, hr: 56, not: "V4R'de ST elevasyonu: sağ ventrikül tutulumu. Nitrat verme, önyükü koru." },
    tani: "İnferior STEMI (sağ ventrikül tutulumu)", dx: ["İnferior STEMI (sağ ventrikül tutulumu)", "Gastroözofageal reflü", "Anterior STEMI", "Tam AV blok"],
    ilk: "V3R–V4R çek, primer PKG'ye hazırla", act: ["Dil altı nitrat ver", "V3R–V4R çek, primer PKG'ye hazırla", "Antiasit ver, taburcu et"],
    mark: { ...mk(KIR, "ST ↑", "II", "III", "aVF", "V1"), ...mk(MAV, "ST ↓", "I", "aVL") },
    bulgu: ["DII, DIII, aVF'de ST elevasyonu", "DIII > DII ve aVL'de çökme: sağ koroner lehine", "V1'de de elevasyon: sağ ventrikülü düşün"],
    yol: ["DII, DIII, aVF yüksekse: inferior STEMI.", "Her inferior STEMI'de sağ derivasyon (V3R–V4R) ve V7–V9 çek.", "Sağ ventrikül tutulduysa: nitrat, diüretik ve morfinden kaçın; hipotansiyonda dikkatli sıvı ver.", "Bradikardi ve AV blok sık görülür; monitörden ayırma."],
    tuzak: "Diyabetik hastada mide yakınması tek belirti olabilir. EKG'yi ilk 10 dakikada çek." });
  vaka({ id: "post", g: "gogus", h: "k71", yas: 74, c: "K", sikayet: "Sırtıma vuran bir ağrı var", klinik: "Hipertansif. 2 saattir geçmeyen ağrı.", hr: 78, ta: "150/90", spo: 95,
    ekg: { ritim: sinus(78, { L: T({ V1: [0, 0.42, -0.5, -0.08, -0.1, 0.22], V2: [0, 1.0, -0.55, -0.2, -0.22, 0.55], V3: [0, 1.2, -0.45, -0.22, -0.23, 0.55], V4: [-0.05, 1.3, -0.35, -0.12, -0.12, 0.42], V6: [-0.1, 0.85, -0.05, 0.04, 0.05, 0.22] }), qt: 0.38 }) },
    ek: { baslik: "Posterior derivasyonlar çekildi", ad: ["V7", "V8", "V9"], L: { V1: [-0.12, 0.5, -0.04, 0.1, 0.12, 0.22], V2: [-0.12, 0.42, -0.03, 0.11, 0.13, 0.22], V3: [-0.1, 0.35, -0.03, 0.09, 0.11, 0.18] }, hr: 78, not: "V7–V9'da ≥ 0,5 mm ST elevasyonu: posterior STEMI doğrulandı." },
    tani: "Posterior STEMI", dx: ["Posterior STEMI", "NSTEMI, acil değil", "Hipokalemi", "Sağ dal bloku"],
    ilk: "V7–V9 çek, STEMI gibi davran", act: ["V7–V9 çek, STEMI gibi davran", "Yarın sabah anjiyo planla", "Ağrı kesici verip izle"],
    mark: mk(MAV, "ST ↓, yüksek R", "V1", "V2", "V3"),
    bulgu: ["V1–V3'te yatay ST çökmesi", "Aynı derivasyonlarda yüksek R ve dik T", "Kâğıdı ters çevir: ayna görüntüsü STEMI'dir"],
    yol: ["V1–V3'te izole ST çökmesi gördün: posterior STEMI'yi ara.", "V7–V9 çek: ≥ 0,5 mm elevasyon tanı koydurur.", "Sorumlu damar çoğunlukla sirkumfleks ya da sağ koroner.", "Tedavi aynı: hemen reperfüzyon."],
    tuzak: "“Sadece ST çökmesi var, NSTEMI” deyip bekletmek en sık hata." });
  vaka({ id: "dw", g: "gogus", h: "e47", yas: 47, c: "E", sikayet: "Göğsüm sıkışıyor, geçmiyor", klinik: "Ailede erken MI. 40 dakikadır süren ağrı.", hr: 86, ta: "140/90", spo: 97,
    ekg: { ritim: sinus(86, { L: T({ I: [-0.04, 0.6, -0.08, -0.05, -0.02, 0.2], II: [-0.07, 0.9, -0.12, -0.08, -0.04, 0.25], V1: [0, 0.2, -0.85, 0.03, 0.05, 0.2], V2: [0, 0.3, -1.1, -0.1, 0.1, 0.95], V3: [0, 0.5, -0.8, -0.26, 0.05, 1.15], V4: [-0.04, 0.9, -0.5, -0.3, 0, 1.1], V5: [-0.06, 1.0, -0.25, -0.24, 0, 0.75], V6: [-0.07, 0.85, -0.1, -0.12, 0, 0.4] }), qt: 0.37, tw: 0.046 }) },
    tani: "De Winter paterni (LAD tıkanıklığı)", dx: ["De Winter paterni (LAD tıkanıklığı)", "Hiperkalemi", "Normal varyant", "Perikardit"],
    ilk: "STEMI eşdeğeri: hemen kateter ekibi", act: ["STEMI eşdeğeri: hemen kateter ekibi", "Kalsiyum glukonat ver", "6 saat sonra troponin bak"],
    mark: mk(TUR, "J ↓ + dik T", "V2", "V3", "V4", "V5"),
    bulgu: ["V2–V5'te J noktası çökük, ST yukarı eğimli", "Ardından uzun, simetrik, sivri T", "aVR'de hafif ST elevasyonu olabilir"],
    yol: ["ST elevasyonu yok ama ağrı tipik: STEMI eşdeğerlerini tek tek ara.", "Yukarı eğimli ST çökmesi + dev T = proksimal LAD.", "Hiperkalemiden farkı: ST çökük, QRS dar, klinik iskemik.", "Kılavuz (ESC 2023) süren koroner tıkanıklığı düşündüren paternleri STEMI gibi yönetir."],
    tuzak: "“STEMI kriteri yok” diye beklemek LAD'yi kaybettirir." });
  vaka({ id: "well", g: "gogus", h: "k48", yas: 50, c: "K", sikayet: "Dün akşam ağrım vardı, şimdi yok", klinik: "Şu an ağrısız. Troponin sınırda.", hr: 68, ta: "130/80", spo: 98,
    ekg: { ritim: sinus(68, { L: T({ I: [-0.04, 0.6, -0.08, 0, 0.01, 0.05], II: [-0.07, 0.95, -0.12, 0, 0.02, 0.2], V1: [0, 0.2, -0.85, 0.02, 0.04, -0.12], V2: [0, 0.38, -1.1, 0.04, 0.07, -0.6], V3: [0, 0.7, -0.8, 0.03, 0.05, -0.8], V4: [-0.05, 1.2, -0.45, 0, 0.02, -0.6], V5: [-0.09, 1.15, -0.2, 0, 0.01, -0.25] }), qt: 0.43, tw: 0.045 }) },
    tani: "Wellens sendromu (kritik LAD darlığı)", dx: ["Wellens sendromu (kritik LAD darlığı)", "Pulmoner emboli", "Normal EKG", "Akut perikardit"],
    ilk: "Yatır, efor testi yapma, erken anjiyo", act: ["Efor testi yap", "Yatır, efor testi yapma, erken anjiyo", "Ağrısı geçmiş, taburcu et"],
    mark: mk(MOR, "Derin T ↓", "V2", "V3", "V4"),
    bulgu: ["V2–V4'te derin, simetrik negatif T", "ST neredeyse izoelektrik, R progresyonu korunmuş", "Hasta EKG anında ağrısızdır"],
    yol: ["Ağrı geçti ama V2–V3'te T derin negatif ya da bifazik: Wellens'i düşün.", "Anlamı: LAD yeniden açılmış, tekrar tıkanabilir.", "Antitrombotik tedavi ve erken invaziv strateji.", "Ağrı dönerse hemen yeni EKG: T'nin “normale dönmesi” yeniden tıkanma olabilir."],
    tuzak: "Efor testi bu hastada ölümcül MI'yı tetikleyebilir." });
  vaka({ id: "lm", g: "gogus", h: "e68", yas: 69, c: "E", sikayet: "Dinlenirken bile ağrıyor", klinik: "Bilinen KAH. Soluk, terli; akciğerde raller.", hr: 104, ta: "95/60", spo: 91,
    ekg: { ritim: sinus(104, { L: T({ I: [-0.04, 0.6, -0.08, -0.16, -0.17, -0.05], II: [-0.07, 0.85, -0.12, -0.18, -0.2, -0.05], V1: [0, 0.2, -0.8, 0.1, 0.1, 0.12], V2: [0, 0.4, -1.0, -0.06, -0.08, 0.15], V3: [0, 0.75, -0.8, -0.18, -0.2, 0.05], V4: [-0.05, 1.2, -0.4, -0.3, -0.33, -0.08], V5: [-0.08, 1.15, -0.2, -0.33, -0.36, -0.1], V6: [-0.08, 0.9, -0.08, -0.24, -0.26, -0.08] }), qt: 0.34, tw: 0.038 }) },
    tani: "Yaygın iskemi: sol ana koroner / çok damar", dx: ["Yaygın iskemi: sol ana koroner / çok damar", "Digoksin etkisi", "Akut perikardit", "Sol ventrikül hipertrofisi"],
    ilk: "Şok bulgusu var: acil anjiyo (< 2 saat)", act: ["Şok bulgusu var: acil anjiyo (< 2 saat)", "72 saat içinde anjiyo", "Beta bloker verip gözle"],
    mark: { ...mk(MAV, "ST ↓", "I", "II", "aVF", "V3", "V4", "V5", "V6"), ...mk(KIR, "ST ↑", "aVR", "V1") },
    bulgu: ["6 ya da daha fazla derivasyonda ST çökmesi", "aVR'de (ve V1'de) ST elevasyonu", "Bulgular ağrı sırasında belirginleşir"],
    yol: ["Yaygın ST çökmesi + aVR elevasyonu: sol ana koroner ya da çok damar iskemisi.", "Önce arz-talep nedenlerini dışla: kanama, hipoksi, sepsis, ağır taşikardi.", "Ağrı sürüyorsa ya da hemodinami bozuksa acil anjiyo.", "Hipotansif, konjesyonu olan hastada beta bloker verme."],
    tuzak: "aVR'ye bakmayı unutma; 12 derivasyonun en çok atlananı." });
  vaka({ id: "sgar", g: "gogus", h: "k78", yas: 80, c: "K", sikayet: "Göğsüm ağrıyor, nefesim daraldı", klinik: "Eskiden beri sol dal bloku var. Ağrı 90 dakikadır sürüyor.", hr: 88, ta: "118/70", spo: 92,
    ekg: { ritim: sinus(88, { L: { ...LBBB, I: { ...LBBB.I, j: 0.13, st: 0.17, t: 0.3 }, II: { ...LBBB.II, j: 0.02, st: 0.03, t: 0.12 }, V5: { ...LBBB.V5, j: 0.17, st: 0.22, t: 0.4 }, V6: { ...LBBB.V6, j: 0.16, st: 0.2, t: 0.36 } }, je: 0.11, qt: 0.42, tw: 0.045 }) },
    tani: "LBBB + akut MI (Sgarbossa pozitif)", dx: ["LBBB + akut MI (Sgarbossa pozitif)", "Eski LBBB, ek bulgu yok", "Ventriküler taşikardi", "Hiperkalemi"],
    ilk: "STEMI gibi davran: hemen reperfüzyon", act: ["LBBB'de EKG yorumlanmaz, bekle", "STEMI gibi davran: hemen reperfüzyon", "Amiodaron ver"],
    mark: mk(KIR, "Konkordan ST ↑", "I", "aVL", "V5", "V6"),
    bulgu: ["QRS ≥ 120 ms, V6'da çentikli geniş R: LBBB", "Normalde LBBB'de ST, QRS'nin tersine kayar", "Burada QRS ve ST aynı yönde yukarı: konkordan elevasyon"],
    yol: ["LBBB'de sor: ST, QRS ile aynı yönde mi?", "Konkordan ≥ 1 mm elevasyon: 5 puan. V1–V3'te konkordan ≥ 1 mm çökme: 3 puan.", "Aşırı diskordan elevasyon (S'nin ≥ %25'i): modifiye Sgarbossa pozitif.", "LBBB + süren iskemik ağrı + instabilite: skor beklemeden kateter ekibini ara."],
    tuzak: "Pil ritminde de aynı mantık kullanılır." });
  vaka({ id: "peri", g: "gogus", h: "e30", yas: 30, c: "E", sikayet: "Nefes alınca batıyor, öne eğilince geçiyor", klinik: "10 gün önce grip geçirmiş. Ateş 37,9 °C.", hr: 98, ta: "125/75", spo: 98,
    ekg: { ritim: sinus(98, { L: T({ I: [-0.03, 0.65, -0.08, 0.09, 0.11, 0.26], II: [-0.06, 1.0, -0.12, 0.15, 0.18, 0.38], V1: [0, 0.2, -0.8, 0.02, 0.02, 0.05], V2: [0, 0.4, -1.1, 0.11, 0.15, 0.4], V3: [0, 0.8, -0.8, 0.14, 0.18, 0.45], V4: [-0.05, 1.3, -0.4, 0.16, 0.2, 0.45], V5: [-0.08, 1.25, -0.2, 0.15, 0.18, 0.4], V6: [-0.08, 1.0, -0.08, 0.13, 0.16, 0.32] }), qt: 0.34 }, { pr: 0.17, dep: { I: -0.04, II: -0.08, V2: -0.03, V3: -0.05, V4: -0.06, V5: -0.06, V6: -0.06 } }) },
    tani: "Akut perikardit", dx: ["Akut perikardit", "Anterior STEMI", "Pulmoner emboli", "Brugada sendromu"],
    ilk: "Eko + troponin, NSAİİ + kolşisin", act: ["Fibrinolitik ver", "Eko + troponin, NSAİİ + kolşisin", "Heparin başla"],
    mark: { ...mk(KIR, "ST ↑ PR ↓", "I", "II", "aVF", "V2", "V3", "V4", "V5", "V6"), ...mk(MAV, "ST ↓ PR ↑", "aVR") },
    bulgu: ["Yaygın, konkav ST elevasyonu; tek bir damar bölgesine uymuyor", "PR çökmesi (en iyi DII'de), aVR'de tersi", "aVL'de resiprokal çökme yok"],
    yol: ["Önce STEMI'yi dışla: bölgesel mi, resiprokal çökme var mı?", "Ağrı pozisyonel ve plöritikse, ST yaygın ve konkavsa perikardit.", "Eko: efüzyon ve duvar hareketi. Troponin: miyokard tutulumu.", "NSAİİ + kolşisin (3 ay), egzersiz kısıtlaması."],
    tuzak: "Şüphedeysen STEMI kabul et ve kardiyolojiye danış." });

  // ============ GENİŞ QRS ============
  vaka({ id: "vt", g: "genis", h: "e63", yas: 63, c: "E", sikayet: "Çarpıntım var, başım dönüyor", klinik: "5 yıl önce MI, LVEF %30. Bilinci açık.", hr: 166, ta: "105/70", spo: 95,
    ekg: { ritim: (x) => { const m = { L: LVT, je: 0.14, qt: 0.36, tw: 0.035 }, n = { L: T({}), qt: 0.34 }; for (let p = 0.096; p < 10; p += 0.74) x.P(p); let t = 0.1; for (let i = 0; i <= 16; i++, t += 0.361) x.B(t, m); /* yakalama vurusu */ x.B(6.186, n); for (t = 6.6; t < 10.3; t += 0.361) x.B(t, m); } }, pmark: 1,
    tani: "Monomorfik ventriküler taşikardi", dx: ["Monomorfik ventriküler taşikardi", "SVT + dal bloku", "Pre-eksite AF", "Sinüs taşikardisi + LBBB"],
    ilk: "Senkronize kardiyoversiyona hazırlan", act: ["Verapamil IV", "Senkronize kardiyoversiyona hazırlan", "Adenozin verip eve gönder"],
    mark: { ...mk(KIR, "Geniş QRS", "V1", "V6"), ...mk(MOR, "Başta R", "aVR") },
    bulgu: ["Düzenli, geniş (> 120 ms) QRS taşikardi", "P dalgaları QRS'den bağımsız yürüyor: AV disosiasyon", "DII şeridinde araya giren dar vuru: yakalama (capture) vurusu"],
    yol: ["Nabız yok: defibrilasyon ve KPR. Nabız var, instabil: hemen senkronize şok.", "Stabil: 12 derivasyonlu EKG çek; VT kabul ederek başla.", "Eski MI ya da kalp yetersizliği varsa geniş QRS taşikardi neredeyse her zaman VT'dir.", "Stabilse: sedasyonla senkronize kardiyoversiyon (120–150 J ile başla) ya da IV prokainamid / amiodaron."],
    tuzak: "“Tansiyonu iyi, VT olamaz” yanlıştır. Verapamil VT'de öldürebilir." });
  vaka({ id: "aberr", g: "genis", h: "k44", yas: 44, c: "K", sikayet: "Birden başladı, boynumda atıyor", klinik: "Bilinen sağ dal bloku var, kalbi yapısal olarak normal.", hr: 184, ta: "118/76", spo: 98,
    ekg: { ritim: (x) => { for (let t = 0.05; t < 10.3; t += 60 / 184) x.B(t, { L: RBBB, je: 0.1, qt: 0.29, tw: 0.026 }); } },
    tani: "SVT + sağ dal bloku", dx: ["SVT + sağ dal bloku", "Torsades de pointes", "Pre-eksite AF", "Hiperkalemi"],
    ilk: "Stabil: vagal manevra, sonra adenozin", act: ["Stabil: vagal manevra, sonra adenozin", "Asenkron defibrilasyon", "IV verapamil, tanıdan emin olmadan"],
    mark: { ...mk(TUR, "rSR′", "V1"), ...mk(TUR, "Geniş S", "I", "V6") },
    bulgu: ["Düzenli geniş QRS, ama morfoloji tipik RBBB", "V1'de rSR′ (sağ kulak daha yüksek), DI ve V6'da geniş S", "Eski EKG'deki RBBB ile aynı morfoloji"],
    yol: ["Eski EKG'yi bul: QRS morfolojisi aynıysa SVT lehine.", "Tipik dal bloku morfolojisi + yapısal hastalık yok: SVT + aberrasyon olabilir.", "Emin değilsen VT gibi tedavi et.", "Düzenli geniş QRS'de vagal manevra ve adenozin tanı için denenebilir; düzensizse asla."],
    tuzak: "SVT dediğin her geniş QRS'yi VT gibi bir kez daha sorgula." });
  vaka({ id: "paf", g: "genis", h: "e23", yas: 24, c: "E", sikayet: "Kalbim delicesine, düzensiz atıyor", klinik: "Daha önce “kısa PR” denmiş. Soluk ama konuşuyor.", hr: 214, ta: "100/65", spo: 97,
    ekg: { ritim: (x) => { let t = 0.05; while (t < 10.2) { const f = x.R() < 0.1 ? 0 : x.rnd(0.65, 1); if (f < 1) x.B(t, { L: T({}), qt: 0.27, tw: 0.024 }, 1 - f); if (f) x.B(t, { L: PRE, je: 0.09, qt: 0.28, tw: 0.026 }, f); t += x.R() < 0.62 ? x.rnd(0.205, 0.265) : x.rnd(0.29, 0.42); } } },
    tani: "Pre-eksite AF (WPW)", dx: ["Pre-eksite AF (WPW)", "Monomorfik VT", "SVT + dal bloku", "Atriyal flutter 2:1"],
    ilk: "Senkronize KV ya da IV prokainamid", act: ["IV diltiazem", "Adenozin 6 mg", "Senkronize KV ya da IV prokainamid"],
    mark: mk(KIR, "Delta, değişken QRS", "I", "V3", "V4", "V5"),
    bulgu: ["Hızlı + geniş + DÜZENSİZ", "QRS genişliği vurudan vuruya değişiyor, başlangıç yayvan (delta)", "En kısa RR < 250 ms: VF riski yüksek"],
    yol: ["Geniş QRS taşikardi düzensizse üç şey düşün: pre-eksite AF, AF + dal bloku, polimorfik VT.", "AV düğüm blokeri YASAK: adenozin, verapamil, diltiazem, beta bloker, digoksin, IV amiodaron.", "İnstabilse hemen senkronize şok; stabilse prokainamid ya da ibutilid.", "Kalıcı çözüm: aksesuar yol ablasyonu."],
    tuzak: "Bu ritimde diltiazem VF'ye çevirebilir." });
  const tdp = (L, t) => { if (t < 2.72) return 0; const k = { I: [0.6, 0.4], II: [0.95, 0], V1: [-0.7, 0.8], V2: [-1.0, 1.0], V3: [1.05, 1.6], V4: [1.1, 2.0], V5: [0.95, 0.3], V6: [0.7, 0.1] }[L]; const ph = 2 * Math.PI * 3.9 * (t - 2.72) + 0.7 * Math.sin(t * 1.7), e = Math.sin(Math.PI * (t - 2.7) / 1.7 + k[1] + 0.35), on = Math.min(1, (t - 2.72) * 4); return on * k[0] * (e * (Math.sin(ph) + 0.25 * Math.sin(2 * ph + 0.7)) + 0.24 * Math.cos(ph + 0.4)); };
  vaka({ id: "tdp", g: "genis", h: "k61", yas: 61, c: "K", sikayet: "Az önce bayıldı, yanıt vermiyor", klinik: "Antibiyotik ve bulantı ilacı alıyor. K⁺ 2,9 mmol/L.", hr: 230, ta: "alınamıyor", spo: null,
    ekg: { ritim: (x) => { const m = { L: T({ II: [-0.07, 0.9, -0.12, 0, 0.04, 0.32], V2: [0, 0.38, -1.1, 0.03, 0.1, 0.5], V3: [0, 0.7, -0.85, 0.03, 0.1, 0.5] }), qt: 0.6, tw: 0.075 }; for (const t of [0.35, 1.0]) { x.P(t - 0.16); x.B(t, m); } x.P(2.02 - 0.16); x.B(2.02, m); }, zemin: tdp },
    tani: "Torsades de pointes", dx: ["Torsades de pointes", "Monomorfik VT", "Ventriküler fibrilasyon", "Pre-eksite AF"],
    ilk: "Nabız yok: defibrilasyon + KPR, IV magnezyum", act: ["Nabız yok: defibrilasyon + KPR, IV magnezyum", "Amiodaron ver", "Senkronize şok için bekle"],
    mark: mk(MOR, "Eksen bükülüyor", "aVF", "aVL", "V4", "V5"),
    bulgu: ["QRS'ler izoelektrik hat çevresinde bükülüyor", "İlk vurularda QT çok uzun", "Kısa–uzun–kısa dizilimle başlıyor"],
    yol: ["Nabız yoksa hemen asenkron defibrilasyon (senkron tutmaz).", "Magnezyum sülfat 2 g IV; K⁺'u 4,5–5 mmol/L'ye çıkar.", "QT uzatan ilaçları kes: makrolid, kinolon, antiemetik, antipsikotik…", "Bradikardiyle tekrarlıyorsa hızı artır: geçici pil ya da izoprenalin."],
    tuzak: "Amiodaron ve prokainamid QT'yi uzatır, torsades'i kötüleştirir." });
  const vf = (L, t) => { const s = { I: 1.3, II: 0, V1: 2.1, V2: 2.9, V3: 3.7, V4: 4.4, V5: 5.2, V6: 0.6 }[L], k = { I: 0.55, II: 0.85, V1: 0.6, V2: 0.9, V3: 1, V4: 1, V5: 0.85, V6: 0.65 }[L]; const a = 0.55 + 0.3 * Math.sin(1.3 * t + s) + 0.15 * Math.sin(2.9 * t); return k * a * 0.55 * (Math.sin(2 * Math.PI * 4.7 * t + s + 1.9 * Math.sin(1.9 * t + s)) + 0.65 * Math.sin(2 * Math.PI * 6.3 * t + 2 * s + 1.4 * Math.sin(2.7 * t)) + 0.4 * Math.sin(2 * Math.PI * 3.1 * t + 3 * s)); };
  vaka({ id: "vf", g: "genis", h: "e55", yas: 56, c: "E", sikayet: "Triyajda yığıldı, nabız alınamıyor", klinik: "10 dakika önce göğüs ağrısı tarif ediyordu.", hr: null, ta: "yok", spo: null,
    ekg: { ritim: () => {}, zemin: vf },
    tani: "Ventriküler fibrilasyon", dx: ["Ventriküler fibrilasyon", "Asistoli", "Torsades de pointes", "Artefakt"],
    ilk: "Hemen KPR ve defibrilasyon", act: ["Önce adrenalin, sonra şok", "Hemen KPR ve defibrilasyon", "12 derivasyonu tekrar çek"],
    mark: mk(KIR, "QRS yok", "II", "V3", "V4"),
    bulgu: ["Seçilebilen P, QRS ya da T yok", "Kaba, düzensiz titreşim", "Nabız yok: artefakt değil"],
    yol: ["Tek soru: nabız var mı? Yoksa EKG incelemesi biter.", "KPR'ye başla, defibrilatörü bağla, hemen şok (bifazik ≥ 150 J).", "Şoktan sonra ritme bakmadan 2 dk KPR.", "3. şoktan sonra adrenalin 1 mg ve amiodaron 300 mg. Sonra nedeni ara: MI, K⁺, hipoksi."],
    tuzak: "12 derivasyon çekmek için KPR'ye ara verme. Dönüşten sonra EKG çek." });

  // ============ DAR QRS ============
  const SVT = T({ I: [-0.03, 0.6, -0.08, -0.05, -0.06, 0.12], II: [-0.05, 1.0, -0.26, -0.09, -0.1, 0.14], V1: { c: [[0, 0.0095, 0.2], [0.026, 0.0095, -0.8], [0.056, 0.009, 0.22]], st: 0.02, t: 0.04 }, V4: [-0.05, 1.25, -0.45, -0.1, -0.1, 0.22], V5: [-0.09, 1.2, -0.2, -0.12, -0.12, 0.18], V6: [-0.09, 0.95, -0.08, -0.1, -0.1, 0.14] });
  vaka({ id: "svt", g: "dar", h: "k26", yas: 26, c: "K", sikayet: "Kalbim birden küt küt atmaya başladı", klinik: "Daha önce de birkaç kez olmuş, kendiliğinden geçmiş. Boynunda atım hissi.", hr: 188, ta: "112/70", spo: 99,
    ekg: { ritim: (x) => { for (let t = 0.1; t < 10.3; t += 60 / 188) x.B(t, { L: SVT, qt: 0.27, tw: 0.025 }); } },
    tani: "SVT (AVNRT)", dx: ["SVT (AVNRT)", "Atriyal fibrilasyon", "Sinüs taşikardisi", "Ventriküler taşikardi"],
    ilk: "Modifiye Valsalva, olmazsa adenozin", act: ["Modifiye Valsalva, olmazsa adenozin", "Amiodaron infüzyonu", "Defibrilasyon"],
    mark: { ...mk(MOR, "Psödo r′", "V1"), ...mk(MOR, "Psödo S", "II", "III", "aVF") },
    bulgu: ["Dar QRS, tam düzenli, 188/dk", "P dalgası görünmüyor (QRS'nin içinde ya da hemen sonunda)", "V1'de psödo r′, inferiorda psödo S: tipik AVNRT"],
    yol: ["Stabil mi? Değilse hemen senkronize kardiyoversiyon (70–120 J).", "Düzenli dar QRS: önce modifiye Valsalva (15 sn ıkın, sonra yatır ve bacakları kaldır).", "Adenozin 6 mg hızlı IV bolus; yanıt yoksa 12, sonra 18 mg. Geniş damar yolu + hızlı SF.", "Dönünce yeni EKG çek: delta dalgası var mı?"],
    tuzak: "Astım atağında adenozin verme; adenozin sırasında EKG kaydını açık tut." });
  const afz = (L, t) => (L === "V1" ? 0.07 : L === "II" ? 0.045 : 0.022) * (Math.sin(38.6 * t) + 0.7 * Math.sin(48.5 * t + 1.3) + 0.5 * Math.sin(33.4 * t + 2.1)) * (0.75 + 0.25 * Math.sin(1.9 * t));
  vaka({ id: "af", g: "dar", h: "e76", yas: 78, c: "E", sikayet: "Üç gündür çarpıntım, halsizliğim var", klinik: "Hipertansiyon ve diyabet var. Bacakları hafif şiş.", hr: 142, ta: "128/80", spo: 94,
    ekg: { ritim: (x) => { let t = 0.2; while (t < 10.3) { x.B(t, { L: T({ II: [-0.05, 0.85, -0.12, -0.03, -0.03, 0.16], V5: [-0.09, 1.3, -0.2, -0.05, -0.06, 0.14], V6: [-0.09, 1.0, -0.08, -0.04, -0.05, 0.12] }), qt: 0.3, tw: 0.03 }); t += x.rnd(0.31, 0.56); } }, zemin: afz },
    tani: "Hızlı ventrikül yanıtlı AF", dx: ["Hızlı ventrikül yanıtlı AF", "SVT (AVNRT)", "Atriyal flutter 2:1", "Sinüs taşikardisi"],
    ilk: "Hız kontrolü + antikoagülasyon", act: ["Hemen elektriksel kardiyoversiyon", "Adenozin ile sonlandır", "Hız kontrolü + antikoagülasyon"],
    mark: mk(TUR, "f dalgaları", "V1", "II"),
    bulgu: ["RR aralıkları tamamen düzensiz", "P dalgası yok, V1'de ince f dalgaları", "Hız 110/dk üzerinde: hızlı ventrikül yanıtı"],
    yol: ["İnstabil mi? Evetse acil senkronize KV (en yüksek enerjiyle başla).", "Süre > 24 saat ya da belirsizse: önce antikoagülasyon ya da TEE, sonra KV.", "Hız: LVEF > %40 ise beta bloker ya da diltiazem/verapamil; ≤ %40 ise beta bloker ve/veya digoksin.", "CHA₂DS₂-VA'yı hesapla. Tetikleyiciyi ara: enfeksiyon, tiroid, iskemi, kalp yetersizliği."],
    tuzak: "3 günlük AF'yi antikoagülansız çevirmek inmeye yol açabilir." });
  const flz = (L, t) => { let ph = (t / 0.2) % 1; const s = ph < 0.68 ? ph / 0.68 : (1 - ph) / 0.32, k = { I: -0.02, II: -0.3, V1: 0, V2: -0.04, V3: -0.04, V4: -0.05, V5: -0.06, V6: -0.06 }[L]; return L === "V1" ? 0.17 * Math.exp(-0.5 * ((ph - 0.8) / 0.09) ** 2) : k * (s - 0.5); };
  vaka({ id: "flut", g: "dar", h: "e70", yas: 70, c: "E", sikayet: "İki gündür çarpıntı, çabuk yoruluyorum", klinik: "KOAH hastası. Nabız ısrarla 150/dk.", hr: 150, ta: "122/74", spo: 91,
    ekg: { ritim: (x) => { for (let t = 0.05; t < 10.3; t += 0.4) x.B(t, { L: T({ II: [-0.04, 0.75, -0.12, 0, 0, 0.06], V1: [0, 0.18, -0.75, 0, 0, 0.02], V2: [0, 0.35, -1.0, 0, 0.02, 0.15], V3: [0, 0.6, -0.8, 0, 0.02, 0.16], V4: [-0.05, 1.0, -0.45, 0, 0, 0.12], V5: [-0.06, 1.0, -0.2, 0, 0, 0.1], V6: [-0.06, 0.8, -0.08, 0, 0, 0.08], I: [-0.03, 0.5, -0.1, 0, 0, 0.08] }), qt: 0.29, tw: 0.026 }); }, zemin: flz },
    tani: "Atriyal flutter, 2:1 iletim", dx: ["Atriyal flutter, 2:1 iletim", "SVT (AVNRT)", "Sinüs taşikardisi", "Atriyal fibrilasyon"],
    ilk: "Vagal/adenozinle F'leri göster, hız kontrolü + antikoagülasyon", act: ["Vagal/adenozinle F'leri göster, hız kontrolü + antikoagülasyon", "Propafenon tek başına", "Ateş düşürücü ver, izle"],
    mark: mk(TUR, "Testere dişi F", "II", "III", "aVF"),
    bulgu: ["Düzenli, sabit 150/dk", "İnferior derivasyonlarda testere dişi, izoelektrik hat yok", "V1'de pozitif küçük F dalgaları, biri QRS'ye yapışık"],
    yol: ["Düzenli ve tam 150/dk: aksi kanıtlanana kadar flutter 2:1.", "Vagal manevra ya da adenozin ritmi kesmez, F dalgalarını açığa çıkarır.", "İnstabil ya da ritim kontrolü isteniyorsa senkronize KV (70–120 J).", "Antikoagülasyon AF ile aynı. Kalıcı çözüm: istmus ablasyonu."],
    tuzak: "Sınıf IC ilacı AV düğüm blokeri olmadan verme: 1:1 iletim ve kollaps." });

  // ============ BRADİKARDİ ============
  vaka({ id: "avb3", g: "yavas", h: "k83", yas: 84, c: "K", sikayet: "Bugün iki kez bayıldım", klinik: "Uykuya meyilli, elleri soğuk.", hr: 33, ta: "82/48", spo: 93,
    ekg: { ritim: (x) => { for (let p = 0.15; p < 10; p += 0.705) x.P(p); for (let t = 0.9; t < 10.3; t += 1.82) x.B(t, { L: ESC, je: 0.11, qt: 0.52, tw: 0.055 }); } }, pmark: 1,
    tani: "Tam AV blok (3. derece)", dx: ["Tam AV blok (3. derece)", "Sinüs bradikardisi", "Mobitz tip 1", "Yavaş ventrikül yanıtlı AF"],
    ilk: "Transkutan pil hazırla, geçici pil için kardiyoloji", act: ["Atropin ver, düzelirse taburcu et", "Transkutan pil hazırla, geçici pil için kardiyoloji", "Beta bloker başla"],
    mark: mk(MOR, "P ≠ QRS", "II", "V1"),
    bulgu: ["P'ler düzenli (~85/dk), QRS'ler düzenli (~33/dk), aralarında ilişki yok", "Geniş QRS kaçış ritmi: His altı, güvenilmez", "PR her vuruda farklı"],
    yol: ["İnstabil mi? Şok, senkop, iskemi, kalp yetersizliği ara.", "Geniş QRS'li yüksek dereceli blokta atropin verme (ERC/RCUK 2025); zaman kaybettirir.", "Transkutan pil köprü olarak; gerekirse izoprenalin 5 µg/dk ya da adrenalin 2–10 µg/dk.", "Geri döndürülebilir nedeni ara: inferior MI, K⁺, AV düğüm bloke eden ilaçlar. Yoksa kalıcı pil."],
    tuzak: "Geçici rahatlama güven vermesin: kaçış odağı her an durabilir." });
  vaka({ id: "mob2", g: "yavas", h: "e75", yas: 75, c: "E", sikayet: "Gözüm karardı, düşecek gibi oldum", klinik: "Şu an iyi. Bir ay önce açıklanamayan düşme.", hr: 52, ta: "118/70", spo: 96,
    ekg: { ritim: (x) => { let i = 0; const m = { L: RBBB, je: 0.1, qt: 0.44 }; for (let p = 0.12; p < 10.2; p += 0.76, i++) { x.P(p); if (i % 3 !== 2) x.B(p + 0.18, m); } } }, pmark: 1,
    tani: "Mobitz tip 2 AV blok", dx: ["Mobitz tip 2 AV blok", "Mobitz tip 1 (Wenckebach)", "Tam AV blok", "Sinüs duraklaması"],
    ilk: "Monitörlü yatış, pil planı", act: ["Holter verip eve gönder", "Monitörlü yatış, pil planı", "Diltiazem başla"],
    mark: mk(MOR, "Düşen QRS", "II"),
    bulgu: ["PR aralığı iletilen vurularda sabit", "Aniden bir P iletilmiyor", "QRS geniş: sorun His–Purkinje'de"],
    yol: ["Düşen vurudan önceki ve sonraki PR'ı karşılaştır.", "PR sabitse Mobitz 2; uzuyorsa Wenckebach.", "Mobitz 2 tam bloğa ilerleyebilir: asemptomatik olsa da kalıcı pil endikasyonu.", "Transkutan pil pedlerini hazır tut."],
    tuzak: "2:1 blokta PR'ın uzadığını göremezsin; geniş QRS varsa Mobitz 2 gibi davran." });
  vaka({ id: "wenck", g: "yavas", h: "e21", yas: 22, c: "E", sikayet: "Şikâyetim yok, spor raporu için geldim", klinik: "Maraton koşuyor. Muayenesi normal.", hr: 54, ta: "115/70", spo: 99,
    ekg: { ritim: (x) => { let i = 0; const pr = [0.19, 0.28, 0.34, null]; for (let p = 0.12; p < 10.2; p += 0.86, i++) { x.P(p); const d = pr[i % 4]; if (d) x.B(p + d, { L: T({ V4: [-0.05, 1.5, -0.5, 0.04, 0.07, 0.5], V5: [-0.09, 1.45, -0.2, 0.03, 0.05, 0.42] }), qt: 0.4 }); } } }, pmark: 1,
    tani: "Mobitz tip 1 (Wenckebach)", dx: ["Mobitz tip 1 (Wenckebach)", "Mobitz tip 2 AV blok", "Tam AV blok", "Atriyal fibrilasyon"],
    ilk: "Güven ver; pil gerekmez", act: ["Acil geçici pil", "Atropin infüzyonu", "Güven ver; pil gerekmez"],
    mark: mk(MOR, "PR uzuyor", "II"),
    bulgu: ["PR giderek uzuyor, sonra bir QRS düşüyor", "QRS dar: blok AV düğümde", "Düşen vurudan sonra PR en kısa hâline dönüyor"],
    yol: ["Asemptomatik, genç, atletik: vagal tonusa bağlı, iyi huylu.", "Eforla kalp hızı artınca blok kaybolur.", "Semptom varsa: AV düğümü yavaşlatan ilaçları kes, atropine yanıt verir.", "Mobitz 2 ile farkını öğrenmek için iki vakayı arka arkaya aç."],
    tuzak: "Her bradikardi acil değildir: hastayı tedavi et, kâğıdı değil." });

  // ============ ATLANINCA ÖLDÜRENLER ============
  vaka({ id: "hk", g: "gizli", h: "e52", yas: 54, c: "E", sikayet: "Bacaklarımda derman kalmadı", klinik: "Diyaliz hastası, son iki seansa gitmemiş.", hr: 56, ta: "105/60", spo: 95,
    ekg: { ritim: sinus(56, { w: 1.75, je: 0.085, L: T({ I: [-0.03, 0.45, -0.25, 0, 0.02, 0.4], II: [-0.05, 0.7, -0.35, 0.02, 0.05, 0.8], V1: [0, 0.25, -0.8, 0.06, 0.08, 0.35], V2: [0, 0.35, -1.0, 0.08, 0.12, 1.25], V3: [0, 0.55, -0.9, 0.06, 0.1, 1.4], V4: [-0.03, 0.85, -0.65, 0.04, 0.08, 1.35], V5: [-0.05, 0.8, -0.45, 0.02, 0.05, 1.0], V6: [-0.05, 0.65, -0.35, 0.02, 0.04, 0.65] }), qt: 0.4, tw: 0.034 }, { pr: 0.25, amp: { all: 0.28 } }) },
    tani: "Hiperkalemi", dx: ["Hiperkalemi", "Hiperakut T (erken MI)", "Hipokalemi", "Sol dal bloku"],
    ilk: "K⁺ sonucunu bekleme: IV kalsiyum", act: ["Laboratuvar sonucunu bekle", "K⁺ sonucunu bekleme: IV kalsiyum", "Amiodaron ver"],
    mark: mk(KIR, "Sivri, dar tabanlı T", "II", "V2", "V3", "V4"),
    bulgu: ["Simetrik, sivri, dar tabanlı T dalgaları", "P silikleşmiş, PR uzamış", "QRS genişliyor: sinüs dalgasına ve arreste gidiş"],
    yol: ["Koru: 10 mL %10 kalsiyum klorür ya da 30 mL %10 kalsiyum glukonat IV. EKG düzelmezse tekrarla.", "Hücre içine sok: 10 Ü regüler insülin + 25 g glukoz; nebül salbutamol 10–20 mg.", "Vücuttan at: diyaliz.", "Şekeri saatlik izle; kalsiyum K⁺'u düşürmez, yalnızca kalbi korur."],
    tuzak: "Böbrek hastasında tuhaf, geniş, yavaş her EKG'yi hiperkalemi say." });
  vaka({ id: "pe", g: "gizli", h: "k34", yas: 35, c: "K", sikayet: "Birden nefesim kesildi", klinik: "Doğum kontrol hapı kullanıyor, sol baldırı şiş.", hr: 118, ta: "98/64", spo: 88,
    ekg: { ritim: sinus(118, { L: T({ I: [-0.02, 0.45, -0.42, 0, 0, 0.18], II: [-0.24, 0.6, -0.12, 0, 0, 0.04], V1: { c: [[-0.01, 0.0095, 0.2], [0.016, 0.0095, -0.5], [0.05, 0.012, 0.4]], j: 0.02, st: 0.02, t: -0.28 }, V2: [0, 0.35, -0.9, 0.02, 0.02, -0.38], V3: [0, 0.6, -0.9, 0.01, 0.01, -0.36], V4: [-0.03, 0.9, -0.8, 0, 0, -0.2], V5: [-0.04, 0.95, -0.55, 0, 0, 0.12], V6: [-0.04, 0.8, -0.4, 0, 0, 0.14] }), qt: 0.31, tw: 0.032 }) },
    tani: "Akut pulmoner emboli", dx: ["Akut pulmoner emboli", "Anterior NSTEMI", "Panik atak", "Akut perikardit"],
    ilk: "Antikoagülan başla, BT anjiyo iste", act: ["Sakinleştirici ver", "Antikoagülan başla, BT anjiyo iste", "Koroner anjiyo planla"],
    mark: { ...mk(MOR, "S", "I"), ...mk(MOR, "Q + T ↓", "III"), ...mk(MAV, "T ↓", "V1", "V2", "V3", "V4") },
    bulgu: ["Sinüs taşikardisi: en sık bulgu", "S1Q3T3 ve V1–V4'te T negatifliği: sağ ventrikül yüklenmesi", "İnkomplet sağ dal bloku"],
    yol: ["EKG PE'yi ne kanıtlar ne dışlar; şüpheyi artırır.", "Şok ya da kalıcı hipotansiyon (SKB < 90): yatak başı eko, sistemik tromboliz.", "Stabil ama olasılık yüksek: antikoagülanı BT'yi beklemeden başla.", "Aynı anda V1–V4 ve DIII'te T negatifliği: iskemiden önce PE'yi düşün."],
    tuzak: "Normal EKG PE'yi dışlamaz." });
  vaka({ id: "brug", g: "gizli", h: "e38", yas: 39, c: "E", sikayet: "Gece uykuda bayılmışım, eşim fark etmiş", klinik: "Ateşi 38,6 °C. Ağabeyi genç yaşta aniden ölmüş.", hr: 74, ta: "120/75", spo: 98,
    ekg: { ritim: sinus(74, { L: T({ V1: { c: [[-0.01, 0.01, 0.22], [0.018, 0.011, -0.35], [0.052, 0.013, 0.16]], j: 0.36, st: 0.1, t: -0.28 }, V2: { c: [[-0.01, 0.01, 0.3], [0.02, 0.012, -0.6], [0.054, 0.013, 0.18]], j: 0.42, st: 0.12, t: -0.35 }, V3: [0, 0.65, -0.85, 0.14, 0.12, 0.25] }), qt: 0.38 }, { pr: 0.2 }) },
    tani: "Tip 1 Brugada paterni", dx: ["Tip 1 Brugada paterni", "Anteroseptal STEMI", "Sağ dal bloku", "Akut perikardit"],
    ilk: "Ateşi düşür, monitörize et, kardiyoloji (ICD)", act: ["Nöroloji polikliniğine yönlendir", "Fibrinolitik ver", "Ateşi düşür, monitörize et, kardiyoloji (ICD)"],
    mark: mk(KIR, "Çadır ST", "V1", "V2"),
    bulgu: ["V1–V2'de ≥ 2 mm, aşağı eğimli (coved) ST elevasyonu", "Hemen ardından negatif T", "Resiprokal değişiklik ve iskemik ağrı yok"],
    yol: ["Genç, senkop, ailede ani ölüm: EKG'de V1–V2'ye özellikle bak.", "Şüphede V1–V2'yi 2. interkostal aralıktan da çek.", "Ateşi agresif düşür; Brugada'yı tetikleyen ilaçlardan kaçın (sınıf IC, bazı psikotroplar).", "Aritmik senkop ya da arrest varsa ICD; aile taraması."],
    tuzak: "Senkopta EKG'yi yalnızca ritme bakarak kapatma." });
  vaka({ id: "lqt", g: "gizli", h: "k32", yas: 32, c: "K", sikayet: "Günlerdir kusuyorum, kramplarım var", klinik: "Antiemetik ve antidepresan kullanıyor. K⁺ 2,5 mmol/L.", hr: 64, ta: "104/66", spo: 98,
    ekg: { ritim: sinus(64, { L: T({ I: [-0.04, 0.6, -0.08, -0.03, -0.04, 0.08], II: [-0.07, 0.95, -0.12, -0.05, -0.06, 0.1], V1: [0, 0.2, -0.85, 0, 0, 0.02], V2: [0, 0.38, -1.15, -0.02, -0.03, 0.14], V3: [0, 0.7, -0.85, -0.05, -0.06, 0.14], V4: [-0.05, 1.2, -0.45, -0.08, -0.09, 0.12], V5: [-0.09, 1.15, -0.2, -0.07, -0.08, 0.1], V6: [-0.09, 0.9, -0.08, -0.05, -0.06, 0.08] }), qt: 0.44, tw: 0.05, u: { I: 0.08, II: 0.2, V1: 0.06, V2: 0.32, V3: 0.36, V4: 0.3, V5: 0.2, V6: 0.14 } }) },
    tani: "Hipokalemi, uzun QT(U)", dx: ["Hipokalemi, uzun QT(U)", "Hiperkalemi", "Normal EKG", "Akut iskemi"],
    ilk: "K⁺ ve Mg²⁺ ver, QT uzatan ilaçları kes", act: ["Bir doz daha antiemetik ver", "K⁺ ve Mg²⁺ ver, QT uzatan ilaçları kes", "Heparin başla"],
    mark: mk(TUR, "T yassı, U belirgin", "V2", "V3", "V4", "II"),
    bulgu: ["Yassı T, ardından belirgin U: “deve hörgücü”", "Hafif ST çökmesi", "QT(U) çok uzun: torsades zemini"],
    yol: ["Gözle test: T, RR'nin yarısını geçiyorsa QT muhtemelen uzun (hız 60–100 iken).", "QTc > 500 ms: torsades riski yüksek, monitörize et.", "K⁺ hedefi 4,5–5 mmol/L; Mg²⁺ düzelmeden K⁺ düzelmez.", "İlaç listesini tek tek tara: antiemetik, SSRI, makrolid, kinolon, antipsikotik."],
    tuzak: "Kusan hastaya düşünmeden verilen antiemetik QT'yi daha da uzatabilir." });
  vaka({ id: "tamp", g: "gizli", h: "k57", yas: 58, c: "K", sikayet: "Yatınca boğuluyorum", klinik: "Meme kanseri tedavisi görüyor. Boyun venleri dolgun, kalp sesleri derinden.", hr: 116, ta: "84/62", spo: 93,
    ekg: { ritim: (x) => { let i = 0; const m = { L: T({}), qt: 0.31, tw: 0.032 }; for (let t = 0.3; t < 10.3; t += 60 / 116, i++) { x.P(t - 0.14, { amp: { all: 0.55 } }); x.B(t, m, i % 2 ? 0.46 : 0.2); } } },
    tani: "Perikart tamponadı", dx: ["Perikart tamponadı", "KOAH alevlenmesi", "Pulmoner emboli", "Hipotiroidi"],
    ilk: "Yatak başı eko, acil perikardiyosentez", act: ["Furosemid IV", "Yatak başı eko, acil perikardiyosentez", "Nitrat infüzyonu"],
    mark: mk(TUR, "Büyük–küçük–büyük", "II", "V2", "V3", "V4"),
    bulgu: ["Düşük voltaj: ekstremitede QRS < 5 mm", "Elektriksel alternans: QRS bir büyük bir küçük", "Sinüs taşikardisi"],
    yol: ["Hipotansiyon + dolgun boyun veni + derinden gelen kalp sesi: Beck triadı.", "Düşük voltaj + alternans gördün: hemen eko.", "Köprü: damar içi sıvı; diüretik, vazodilatör ve mümkünse pozitif basınçlı ventilasyondan kaçın.", "Kesin tedavi: perikardiyosentez."],
    tuzak: "Dispneik diye furosemid vermek önyükü düşürür, kollaps yaptırır." });

  // ============ KABA YAKLAŞIM KARTLARI ============
  const kart = {
    gogus: { baslik: "Göğüs ağrısında EKG: 4 soru", adim: [
      ["ST elevasyonu var mı?", "J noktasından ölç, en az 2 komşu derivasyon. V2–V3: erkek ≥ 40 yaş ≥ 2 mm, < 40 yaş ≥ 2,5 mm, kadın ≥ 1,5 mm. Diğerleri ≥ 1 mm."],
      ["Hangi bölge, hangi damar?", "Aşağıdaki haritadan bul. Resiprokal çökme STEMI'yi destekler."],
      ["ST elevasyonu yoksa eşdeğer var mı?", "Posterior (V1–V3 çökme), De Winter, yaygın çökme + aVR, LBBB'de konkordans. Ağrısız hastada Wellens."],
      ["Reperfüzyon nerede, ne kadar sürede?", "PKG 120 dk içinde mümkünse kateter. Değilse 10 dk içinde fibrinoliz, ardından sevk."]],
      harita: 1, ornek: ["ant", "inf", "post"] },
    genis: { baslik: "Geniş QRS taşikardi: 4 soru", adim: [
      ["Nabız var mı, stabil mi?", "Nabız yok: defibrilasyon + KPR. İnstabil: hemen senkronize şok."],
      ["Düzenli mi?", "Düzenliyse VT kabul et. Düzensizse: pre-eksite AF, AF + dal bloku, polimorfik VT/torsades."],
      ["VT'yi kanıtlayan ipucu var mı?", "AV disosiasyon, yakalama ya da füzyon vurusu, aVR'de baştan R, prekordiyal konkordans. Eski MI tek başına VT için yeterli şüphedir."],
      ["Neyi asla vermiyorum?", "Nedeni belirsiz geniş QRS'de verapamil yok. Düzensiz geniş QRS'de AV düğüm blokeri yok."]],
      ornek: ["vt", "paf", "tdp"] },
    dar: { baslik: "Dar QRS taşikardi: 4 soru", adim: [
      ["Stabil mi?", "Şok, senkop, iskemik ağrı, akciğer ödemi varsa senkronize kardiyoversiyon."],
      ["Düzenli mi?", "Tamamen düzensiz: AF. Düzenli: SVT, flutter ya da sinüs taşikardisi."],
      ["P nerede?", "Her QRS'den önce normal P: sinüs, nedeni tedavi et. P yok: AVNRT. Sabit 150/dk: flutter 2:1."],
      ["AV düğümü yavaşlat", "Modifiye Valsalva → adenozin. SVT kesilir; flutterde F dalgaları ortaya çıkar."]],
      ornek: ["svt", "flut", "af"] },
    yavas: { baslik: "Bradikardi: 4 soru", adim: [
      ["Hasta kötü mü?", "Şok, senkop, iskemi, kalp yetersizliği varsa acil tedavi. Yoksa önce tanı."],
      ["Her P'nin bir QRS'i var mı?", "Varsa sinüs bradikardisi ya da 1. derece blok. Yoksa 2. ya da 3. derece blok."],
      ["PR uzuyor mu, sabit mi, bağlantısız mı?", "Uzuyor: Wenckebach. Sabit ve aniden düşüyor: Mobitz 2. Bağlantısız: tam blok."],
      ["QRS dar mı, geniş mi?", "Dar: AV düğüm, atropin 0,5 mg (en çok 3 mg). Geniş ve yüksek dereceli blok: atropin değil, pil."]],
      ornek: ["avb3", "mob2", "wenck"] },
    gizli: { baslik: "60 saniyede sistematik okuma", adim: [
      ["Hız ve ritim", "Düzenliyse 300 / büyük kare. Düzensizse DII şeridindeki QRS sayısı × 6."],
      ["Aks ve aralıklar", "DI ve aVF yukarı: normal aks. PR 120–200 ms, QRS < 120 ms, QTc < 450 (E) / < 460 (K) ms."],
      ["ST ve T", "Bölge bölge bak: inferior, lateral, anterior; sonra aVR ve V1–V2'ye geri dön."],
      ["Son soru: başka ne öldürür?", "Sivri T + geniş QRS: K⁺. V1–V2 çadır ST: Brugada. S1Q3T3 + taşikardi: PE. Alternans: tamponad. Uzun QT: torsades."]],
      ornek: ["hk", "pe", "brug"] },
  };
  const harita = [
    { ad: "Anterior", d: ["V1", "V2", "V3", "V4"], damar: "LAD", c: "#d6283c", res: "DII, DIII, aVF" },
    { ad: "İnferior", d: ["II", "III", "aVF"], damar: "RCA (%80), Cx", c: "#1f62d6", res: "DI, aVL" },
    { ad: "Lateral", d: ["I", "aVL", "V5", "V6"], damar: "Cx, diagonal", c: "#0f8f6b", res: "DIII, aVF" },
    { ad: "Posterior", d: ["V1", "V2", "V3"], damar: "Cx, RCA", c: "#7a3fd1", res: "V1–V3 ayna görüntüsü; V7–V9 çek" },
    { ad: "Sağ ventrikül", d: ["V1"], damar: "Proksimal RCA", c: "#c46a00", res: "V3R–V4R çek" },
  ];
  g.VAKA = { liste: V, grup, kart, harita, normal: { ritim: sinus(72, { L: N, qt: 0.39 }) } };
})(window);
