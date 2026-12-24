/* EKG Odası: Simülasyon (herkese açık), Yaklaşım (herkese açık), Örnek EKG'ler (500 EKG, /api/ekg-bankasi, şifreli).
   Dil: <html lang>; index-en.html İngilizce metinleri vakalar-en.js ve /api/ekg-bankasi?lang=en ile gösterir.
   Adres: #sim-<vaka>, #yaklasim-<grup>, #ornek-<no>. İlerleme bu tarayıcıda saklanır. */
(() => {
  "use strict";
  const EN = document.documentElement.lang === "en", t = (tr, en) => (EN ? en : tr), YOL = EN ? "/en" : "";
  const { liste: V, grup: GRUP, harita: HARITA } = EN ? window.VAKA_EN : window.VAKA;
  const HARF = "ABCD", main = document.querySelector("main");
  const ONIZLEME = !!window.BANKA, gomulu = window.self !== window.top && !ONIZLEME;
  const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const ik = (n, c = "") => `<svg viewBox="0 0 24 24" aria-hidden="true" class="${c}">${window.SIMGE[n]}</svg>`;
  const grupBul = (id) => GRUP.find((g) => g.id === id);
  const kisi = (x) => (EN ? `${x.yas}-year-old ${x.c === "K" ? (x.yas < 18 ? "girl" : "woman") : x.yas < 18 ? "boy" : "man"}` : `${x.yas} yaş, ${x.c === "K" ? "kadın" : "erkek"}`);
  const oku = (k) => { try { return JSON.parse(localStorage.getItem(k) || "{}"); } catch { return {}; } };
  const yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const adres = (h) => { try { history.replaceState(null, "", "#" + h); } catch {} };
  const rastgele = (l) => l[Math.floor(Math.random() * l.length)];
  let sekme = "", temizle = [];

  // ---------- EKG kutusu
  const DUZEN = [["I", "aVR", "V1", "V4"], ["II", "aVL", "V2", "V5"], ["III", "aVF", "V3", "V6"]];
  const EKG_KUTU = `<section class="ecg shell"><div class="tools"><strong>${ik("ekg")}${t("12 derivasyonlu EKG", "12-lead ECG")}</strong><span>25 mm/${t("sn", "s")}, 10 mm/mV</span><button class="plain" data-buyut>${ik("buyut")}${t("Büyüt", "Enlarge")}</button></div><div class="paper"></div></section>`;

  /** Sayfadaki EKG kutusunu çizer; dönen ayarla({mark, pmark}) işaretleri değiştirir. */
  function ekgKur(sinyal, o) {
    const kap = $(".paper", main), cv = document.createElement("canvas");
    cv.setAttribute("role", "img");
    cv.setAttribute("aria-label", t("12 derivasyonlu EKG, altta uzun DII şeridi", "12-lead ECG with a long lead II strip below"));
    kap.append(cv);
    let dar = null, en = 0;
    const dugmeler = () => {
      $$("button", kap).forEach((b) => b.remove());
      const W = dar ? 138 : 264, H = dar ? 190 : 117;
      const ekle = (l, x, y, w) => {
        const b = document.createElement("button");
        b.type = "button";
        b.title = `${EKG.nm(l)}, 10 ${t("saniye", "seconds")}`;
        b.setAttribute("aria-label", t(`${EKG.nm(l)} derivasyonunu büyüt`, `Enlarge lead ${EKG.nm(l)}`));
        b.style.cssText = `left:${(x / W) * 100}%;top:${((y - 13) / H) * 100}%;width:${(w / W) * 100}%;height:${(25.5 / H) * 100}%`;
        b.onclick = () => buyut(sinyal, l, o);
        kap.append(b);
      };
      if (dar) EKG.LEADS.forEach((l, i) => ekle(l, 11 + 62.5 * Math.floor(i / 6), 20 + 25.5 * (i % 6), 62.5));
      else DUZEN.forEach((r, i) => r.forEach((l, q) => ekle(l, 11 + 62.5 * q, 21 + 27 * i, 62.5)));
      ekle("II", 11, dar ? 175 : 103, dar ? 125 : 250);
    };
    const ciz = () => {
      const w = kap.clientWidth;
      if (!w) return;
      en = w;
      if (dar !== w < 620) { dar = w < 620; dugmeler(); }
      EKG.kagit(cv, sinyal, { en: w, dar, mark: o.mark, pmark: o.pmark });
    };
    const ro = new ResizeObserver(() => kap.clientWidth !== en && ciz());
    ro.observe(kap);
    temizle.push(() => ro.disconnect());
    ciz();
    $("[data-buyut]", main).onclick = () => buyut(sinyal, null, o);
    return { ayarla(y) { Object.assign(o, y); ciz(); } };
  }

  function buyut(sinyal, l, o) {
    let kat = 1;
    const TUMU = t("Tümü", "All"), sec = l || TUMU;
    const d = diyalog(l ? `${EKG.nm(l)}, 10 ${t("saniye", "seconds")}` : t("12 derivasyonlu EKG", "12-lead ECG"), `<div class="cips">${[TUMU, ...EKG.LEADS].map((x) => `<button class="soft" data-l="${x}" aria-pressed="${sec === x}">${x === TUMU ? x : EKG.nm(x)}</button>`).join("")}${l ? `<button class="icon sona" data-k="-0.5" aria-label="${t("Küçült", "Zoom out")}">${ik("uzak")}</button><button class="icon" data-k="0.5" aria-label="${t("Yakınlaştır", "Zoom in")}">${ik("yakin")}</button>` : ""}</div><div class="scrollpaper"><canvas></canvas></div>`, true);
    const cv = $("canvas", d), kap = $(".scrollpaper", d);
    const ciz = () => (l ? EKG.kagit(cv, sinyal, { en: Math.max(860, kap.clientWidth) * kat, tek: l }) : EKG.kagit(cv, sinyal, { en: Math.max(1050, kap.clientWidth), mark: o.mark, pmark: o.pmark }));
    ciz();
    d.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (b?.dataset.l) { d.close(); buyut(sinyal, b.dataset.l === TUMU ? null : b.dataset.l, o); }
      if (b?.dataset.k) { kat = Math.min(3, Math.max(1, kat + +b.dataset.k)); ciz(); }
    });
  }

  // ---------- Pencere
  function diyalog(baslik, icerik, genis) {
    const d = document.createElement("dialog");
    if (genis) d.className = "max";
    d.setAttribute("aria-label", baslik);
    d.innerHTML = `<div class="modalBody"><div class="dialogTitle"><h2>${baslik}</h2><button class="icon" data-kapat aria-label="${t("Kapat", "Close")}">${ik("kapat")}</button></div>${icerik}</div>`;
    d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-kapat]")) d.close(); });
    d.addEventListener("close", () => d.remove());
    document.body.append(d);
    d.showModal();
    return d;
  }

  // ---------- Şıklar ve sonuç başlığı
  const siklar = (sec, dogru, c) => `<div class="choices">${sec.map((s, i) => `<button data-s="${i}" ${c == null ? "" : `disabled class="${i === dogru ? "correct" : i === c ? "wrong" : "faded"}"`}><span>${HARF[i]}</span>${s}${c == null ? "" : i === dogru ? ik("dogru") : i === c ? ik("kapat") : ""}</button>`).join("")}</div>`;
  const sonuc = (c, dogru) => `<div class="feedbackTitle"><strong class="${c === dogru ? "mint" : "coral"}">${c === dogru ? `${ik("tamam")}${t("Doğru", "Correct")}` : `${ik("hedef")}${t("Doğru yanıt", "Correct answer:")} ${HARF[dogru]}`}</strong><button class="plain" data-tekrar>${ik("tekrar")}${t("Tekrar çöz", "Try again")}</button></div>`;
  const durumIk = (c, dogru) => (c == null ? "" : c === dogru ? ik("dogru", "mint") : ik("kapat", "coral"));

  // ---------- 1. Simülasyon
  const SK = "neu-ekg-sim", P_GOSTER = new Set(["chb", "mob1", "mob2"]);
  let sc = oku(SK), si = 0;

  function simCiz() {
    const v = V[si], c = sc[v.id], bitti = c != null, arrest = v.g === "arrest", f = v.foto % 9, g = grupBul(v.g);
    const n = V.filter((x) => sc[x.id] != null).length, d = V.filter((x) => sc[x.id] === x.dogru).length;
    const olcum = (ikon, ad, deger, birim, renk) => `<div style="--c:var(--${renk})"><span>${ik(ikon)}${ad}</span><b>${deger}</b><small>${birim}</small></div>`;
    main.innerHTML = `
      <div class="topline"><div class="titling"><div class="kicker">${t("Vaka", "Case")} ${si + 1} <span>/ ${V.length}</span></div><h1>${v.ad}</h1></div>
        <div class="actions"><button class="plain" data-kart>${ik("kitap")}${t("Kaba yaklaşım", "Quick approach")}</button><button class="soft" data-rast>${ik("rast")}${t("Rastgele hasta", "Random patient")}</button><button class="soft" data-liste>${ik("liste")}${t("Vaka listesi", "Case list")}</button>
        <div class="twins"><button class="icon" data-git="-1" aria-label="${t("Önceki vaka", "Previous case")}">${ik("sol")}</button><button class="icon" data-git="1" aria-label="${t("Sonraki vaka", "Next case")}">${ik("sag")}</button></div></div></div>
      ${arrest ? `<div class="arrest">${ik("bilgi")}${t("Arrestte 12 derivasyon bekleme. Bu kayıt yalnızca ritim eğitimi içindir.", "Do not wait for a 12-lead ECG in cardiac arrest. This tracing is for rhythm training only.")}</div>` : ""}
      <div class="clinical">${EKG_KUTU}
        <aside class="profile shell"><div class="portrait"><div class="photo" role="img" aria-label="${t("Sedyede yatan temsili hasta", "Illustrative patient on a stretcher")}" style="background-image:url(hasta${v.foto > 8 ? 2 : 1}.webp);background-position:${(f % 3) * 50}% ${Math.floor(f / 3) * 50}%"></div><div class="photoCap">${kisi(v)}</div></div>
        <div class="clinicalText"><p>${v.oyku}</p></div>
        <div class="vitals">${olcum("nabiz", t("Nabız", "Pulse"), arrest ? t("Yok", "None") : v.hr, arrest ? "" : t("/dk", "/min"), "red")}${olcum("ta", t("Tansiyon", "BP"), v.ta || "–", "mmHg", "gold")}${olcum("spo", "SpO₂", v.spo || "–", "%", "blue")}</div></aside></div>
      <section class="quiz"><div class="qhead"><h2>${v.soru}</h2>${bitti ? "" : `<button class="hintBtn" data-ipucu aria-expanded="false">${ik("ipucu")}${t("İpucu", "Hint")}</button>`}</div>
        <p class="hint" hidden>${v.ipucu}</p>${siklar(v.sec, v.dogru, c)}
        ${bitti ? `<div class="feedback" role="status">${sonuc(c, v.dogru)}<div class="lesson"><div><b>${t("EKG bulgusu", "ECG finding")}</b><p>${v.bulgu}</p></div><div><b>${t("İlk yaklaşım", "First steps")}</b><p>${v.ilk}</p></div></div>
          <div class="fbtn"><button class="primary" data-ileri>${n === V.length ? t("Sonucumu gör", "See my result") : t("Sonraki vaka", "Next case")}</button><button class="soft" data-kart>${ik("kitap")}${t("Kaba yaklaşım", "Quick approach")}: ${g.ad}</button></div></div>` : ""}</section>
      <div class="progressRow"><button class="plain" data-ozet>${ik("pano")}${n} / ${V.length} ${t("vaka", "cases")}</button><progress value="${n}" max="${V.length}"></progress><span>${d} ${t("doğru", "correct")}</span></div>`;
    const mark = Object.fromEntries(v.odak.map((l) => [l, { c: "#08947c", t: "" }]));
    const e = ekgKur(SIM.sinyal(v), { mark: bitti ? mark : {}, pmark: bitti && P_GOSTER.has(v.id) });
    const ip = $("[data-ipucu]", main), kutu = $(".hint", main);
    if (ip) ip.onclick = () => {
      kutu.hidden = !kutu.hidden;
      ip.setAttribute("aria-expanded", !kutu.hidden);
      ip.innerHTML = ik("ipucu") + (kutu.hidden ? t("İpucu", "Hint") : t("İpucunu gizle", "Hide hint"));
      e.ayarla({ mark: kutu.hidden ? {} : mark });
    };
  }
  function simGit(i) { si = (i + V.length) % V.length; adres(`sim-${V[si].id}`); ciz(); scrollTo(0, 0); }
  function simRastgele() {
    const diger = V.map((_, i) => i).filter((i) => i !== si), yeni = diger.filter((i) => sc[V[i].id] == null);
    simGit(rastgele(yeni.length ? yeni : diger));
  }
  function simListe() {
    let g = "";
    const d = diyalog(t("Vaka listesi", "Case list"), "<div></div>"), ek = $(".modalBody", d).lastElementChild;
    const doldur = () => {
      const l = V.filter((v) => !g || v.g === g);
      ek.innerHTML = `<div class="cips"><button class="soft" data-g="" aria-pressed="${!g}">${t("Tümü", "All")}</button>${GRUP.map((x) => `<button class="soft" data-g="${x.id}" aria-pressed="${g === x.id}">${x.ad}</button>`).join("")}</div>
        <div class="arabar">${l.length} ${t("vaka", "cases")}</div><div class="caselist">${l.map((v) => { const i = V.indexOf(v); return `<button data-i="${i}" class="${i === si ? "current" : ""}"><span>${String(i + 1).padStart(2, "0")}</span><div>${v.ad}<small>${kisi(v)}. ${grupBul(v.g).ad}</small></div>${durumIk(sc[v.id], v.dogru)}</button>`; }).join("")}</div>`;
    };
    doldur();
    ek.onclick = (e) => {
      const b = e.target.closest("button");
      if (b?.dataset.g != null) { g = b.dataset.g; doldur(); }
      if (b?.dataset.i) { d.close(); simGit(+b.dataset.i); }
    };
  }
  function ozet() {
    const cozulen = V.filter((x) => sc[x.id] != null), dogru = cozulen.filter((x) => sc[x.id] === x.dogru).length, yanlis = cozulen.length - dogru;
    const d = diyalog(t("İlerlemem", "My progress"), `<p>${t(`${cozulen.length} vaka çözdün: ${dogru} doğru, ${yanlis} yanlış. İlerlemen bu tarayıcıda saklanır.`, `Cases solved: ${cozulen.length} (${dogru} correct, ${yanlis} wrong). Your progress is saved in this browser.`)}</p>
      <div class="alt">${GRUP.map((g) => { const l = V.filter((v) => v.g === g.id); return `<div class="summaryRow"><span>${g.ad}</span><b>${l.filter((v) => sc[v.id] === v.dogru).length} / ${l.length} ${t("doğru", "correct")}</b></div>`; }).join("")}</div>
      <div class="fbtn alt">${yanlis ? `<button class="primary" data-yanlis>${t("Yanlışları tekrar çöz", "Retry the wrong ones")}</button>` : ""}${cozulen.length ? `<button class="soft" data-sil>${ik("tekrar")}${t("Baştan başla", "Start over")}</button>` : ""}</div>`);
    d.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (b && "yanlis" in b.dataset) {
        const ilk = V.findIndex((v) => sc[v.id] != null && sc[v.id] !== v.dogru);
        V.forEach((v) => { if (sc[v.id] !== v.dogru) delete sc[v.id]; });
        yaz(SK, sc); d.close(); simGit(ilk);
      }
      if (b && "sil" in b.dataset) {
        if (!b.dataset.emin) { b.dataset.emin = "1"; b.textContent = t("Bütün cevaplarımı sil", "Delete all my answers"); return; }
        sc = {}; yaz(SK, sc); d.close(); simGit(0);
      }
    });
  }

  // ---------- 2. Yaklaşım
  let yg = "gogus";
  const bolunmez = (t) => t.replace(/([≥<]) (\d[\d,.]*) mm/g, "$1\u00a0$2\u00a0mm").replace(/(V\d)–(V\d)/g, "$1\u2060–\u2060$2");
  const adimlar = (g) => `<ol class="adim">${g.adim.map(([b, m]) => `<li><h3>${b}</h3><p>${bolunmez(m)}</p></li>`).join("")}</ol><p class="not">${ik("bilgi")}<span>${g.not}</span></p>`;
  function kart(id) {
    const g = grupBul(id), d = diyalog(`${t("Kaba yaklaşım", "Quick approach")}: ${g.ad}`, `<div style="--r:${g.renk}">${adimlar(g)}</div><div class="fbtn alt"><button class="soft" data-tam>${ik("yol")}${t("Tipik görünümlere bak", "See typical patterns")}</button></div>`);
    $("[data-tam]", d).onclick = () => { d.close(); yg = id; ac("yaklasim"); };
  }
  /** Kutunun genişliğini izleyen tuval. */
  function tuval(k, ciz) {
    const cv = document.createElement("canvas");
    k.append(cv);
    let en = 0;
    const yenile = () => { const w = k.clientWidth; if (w && w !== en) { en = w; ciz(cv, w); } };
    const ro = new ResizeObserver(yenile);
    ro.observe(k);
    temizle.push(() => ro.disconnect());
    yenile();
  }
  const seritler = (l) => l.map(([id, d, t]) => `<figure><div data-serit="${id}|${d}"></div><figcaption>${t}</figcaption></figure>`).join("");
  const seritCiz = (kap) => $$("[data-serit]", kap).forEach((k) => {
    const [id, l] = k.dataset.serit.split("|"), s = SIM.sinyal(V.find((x) => x.id === id));
    tuval(k, (cv, en) => EKG.kagit(cv, s, { en, tek: l, sure: 2.8, t0: 0.05, boy: 42 }));
  });
  function yaklasimCiz() {
    const g = grupBul(yg), v = V.filter((x) => x.g === yg), haritali = yg === "gogus", serit = g.serit || [];
    main.innerHTML = `
      <div class="topline"><h1>${t("Kaba yaklaşım", "Quick approach")}</h1></div>
      <div class="gruplar">${GRUP.map((x) => `<button data-yg="${x.id}" aria-pressed="${x.id === yg}" style="--r:${x.renk}"><b>${x.ad}</b><small>${x.ozet}</small></button>`).join("")}</div>
      <section class="yol" style="--r:${g.renk}">${adimlar(g)}
        <h2 class="bolum ara">${t("Tipik görünümler", "Typical patterns")}</h2>
        ${g.desen ? `<div class="desenler">${g.desen.map((x, i) => `<figure><div data-desen="${i}"></div><figcaption><b>${x.ad}</b>${bolunmez(x.ac)}</figcaption></figure>`).join("")}</div>` : ""}
        ${serit.length ? `<div class="seritler">${seritler(serit)}</div>` : ""}
        ${haritali ? `<h2 class="bolum ara">${t("Bölge ve damar", "Territory and artery")}</h2><div class="harita"></div>` : ""}
        <div class="fbtn" style="margin-top:22px"><button class="primary" data-coz>${t(`Bu gruptan ${v.length} hasta çöz`, `Solve ${v.length} patients from this group`)}</button>${g.konu.length ? `<button class="soft" data-konu="${g.konu.join("|")}">${ik("ornek")}${t("Örnek EKG'lerde çalış", "Work through practice ECGs")}</button>` : ""}</div></section>`;
    $$("[data-desen]", main).forEach((k) => tuval(k, (cv, en) => EKG.desen(cv, g.desen[+k.dataset.desen], { en })));
    seritCiz(main);
    if (haritali) haritaCiz(0);
  }
  function haritaCiz(i) {
    const h = HARITA[i];
    const kap = $(".harita", main);
    kap.innerHTML = `<div class="cips">${HARITA.map((x, n) => `<button class="soft" data-h="${n}" aria-pressed="${n === i}">${x.ad}</button>`).join("")}</div>
      <div class="hg">${DUZEN.flat().map((l) => `<span class="${h.d.includes(l) ? "v" : h.k.includes(l) ? "k" : ""}">${EKG.nm(l)}</span>`).join("")}</div>
      <div><p><b>${t("Damar", "Artery")}:</b> ${h.damar}</p><p><b>${h.karsi ? t("Resiprokal çökme olabilir", "Possible reciprocal depression") : t("Unutma", "Remember")}:</b> ${h.karsi || h.unutma}</p><p class="renkler"><span class="v">${t("ST yükselir", "ST elevated")}</span><span class="k">ST ${h.not ? t("çökebilir", "may be depressed") : t("çöker", "depressed")}</span></p></div>
      <div class="desenler">${h.ornek.map((x, n) => `<figure><div data-ornek="${n}"></div><figcaption>${bolunmez(x.ac)}</figcaption></figure>`).join("")}</div>${h.not ? `<p class="not">${ik("bilgi")}<span>${bolunmez(h.not)}</span></p>` : ""}`;
    $$("[data-ornek]", kap).forEach((k) => tuval(k, (cv, en) => EKG.desen(cv, h.ornek[+k.dataset.ornek], { en })));
  }

  // ---------- 3. Örnek EKG'ler (500)
  const OK = "neu-ekg-okuma", ZOR = ["", t("Temel", "Basic"), t("Orta", "Intermediate"), t("Zor", "Hard")];
  let B = null, L = [], oc = oku(OK), on = 0, F = { konu: [], zor: 0, durum: "" }, yukleniyor = false;
  const COZMEDIM = t("Çözmediklerim", "Unanswered"), YANLISLAR = t("Yanlışlarım", "My mistakes");
  /** konu Türkçe anahtardır (GRUP.konu ile eşleşir); ekranda konuAd gösterilir. */
  const konuAd = (k) => B.find((x) => x.konu === k)?.konuAd || k;
  const bosMu = (x) => oc[x.no] == null, konuGrup = (k) => (GRUP.find((g) => g.konu.includes(k)) || GRUP[5]).id;

  function suz() {
    L = B.filter((x) => (!F.konu.length || F.konu.includes(x.konu)) && (!F.zor || x.zor === F.zor) && (!F.durum || (F.durum === "bos" ? bosMu(x) : !bosMu(x) && oc[x.no] !== x.dogru)));
  }
  async function ornekAc() {
    if (B) return ornekCiz();
    if (yukleniyor) return;
    yukleniyor = true;
    main.innerHTML = `<p class="bos">${t("EKG'ler yükleniyor…", "Loading ECGs…")}</p>`;
    let durum = 200;
    try {
      if (ONIZLEME) B = window.BANKA;
      else { const r = await fetch(`/api/ekg-bankasi${EN ? "?lang=en" : ""}`); durum = r.status; if (r.ok) B = await r.json(); }
    } catch { durum = 0; }
    yukleniyor = false;
    if (sekme !== "ornek") return;
    if (!B) { if (durum === 401) kapi(); else main.innerHTML = `<p class="bos">${t("EKG'ler yüklenemedi. Sayfayı yenileyin.", "The ECGs could not be loaded. Refresh the page.")}</p>`; return; }
    suz();
    if (!B[on - 1] || (F.konu.length && !L.includes(B[on - 1]))) on = (L.find(bosMu) || L[0]).no;
    adres(`ornek-${on}`);
    ciz();
  }
  function kapi() {
    main.innerHTML = `<section class="gate shell"><span class="gateIcon">${ik("kilit")}</span><h1>${t("Örnek EKG'ler", "Practice ECGs")}</h1><p>${t("500 EKG, tek satır öykü, dört şık. Staj grubunuza verilen şifreyle girin.", "500 ECGs, a one-line history, four options. Enter with the password given to your clerkship group.")}</p>
      <form><input name="sifre" type="password" autocomplete="off" aria-label="${t("Stajyer şifresi", "Class password")}" placeholder="${t("Stajyer şifresi", "Class password")}" required><button class="primary">${t("Giriş", "Sign in")}</button></form><p role="alert" hidden></p>
      <a href="${YOL}/giris?next=${YOL}/ekg/okuma" target="_top">${t("Ekip üyesiyim, kendi hesabımla gireceğim", "I am a team member, sign in with my own account")}</a></section>`;
    $("form", main).onsubmit = async (e) => {
      e.preventDefault();
      const b = $("form button", main), h = $("[role=alert]", main);
      b.disabled = true;
      h.hidden = true;
      try {
        const r = await fetch(`/api/ekg-bankasi${EN ? "?lang=en" : ""}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sifre: e.target.sifre.value.trim() }) });
        if (r.ok) return ornekAc();
        h.textContent = (await r.json()).error;
      } catch { h.textContent = t("Bağlantı kurulamadı. Yeniden deneyin.", "Connection failed. Try again."); }
      h.hidden = false;
      b.disabled = false;
    };
  }
  function ornekCiz() {
    const v = B[on - 1], c = oc[on], bitti = c != null, n = B.filter((x) => !bosMu(x)).length, d = B.filter((x) => oc[x.no] === x.dogru).length;
    const ad = F.durum === "bos" ? COZMEDIM : F.durum === "yanlis" ? YANLISLAR : F.konu.length === 1 ? konuAd(F.konu[0]) : F.konu.length ? t("Seçili konular", "Selected topics") : F.zor ? ZOR[F.zor] : "";
    main.innerHTML = `
      <div class="topline"><div class="titling"><div class="kicker">${t("EKG", "ECG")} ${on} <span>/ ${B.length}</span></div><h1>${ad ? `${ad} <span class="say">(${L.length})</span>` : t("Örnek EKG'ler", "Practice ECGs")}</h1></div>
        <div class="actions">${ONIZLEME ? "" : `<a class="btn plain" href="${YOL}/ekg/yarisma" target="_top">${ik("canli")}${t("Canlı yarışma", "Live quiz")}</a>`}<button class="soft" data-orast>${ik("rast")}${t("Rastgele EKG", "Random ECG")}</button><button class="soft" data-oliste>${ik("liste")}${t("EKG listesi", "ECG list")}</button>
        <div class="twins"><button class="icon" data-ogit="-1" aria-label="${t("Önceki EKG", "Previous ECG")}">${ik("sol")}</button><button class="icon" data-ogit="1" aria-label="${t("Sonraki EKG", "Next ECG")}">${ik("sag")}</button></div></div></div>
      <div class="clinical">${EKG_KUTU}<aside class="oku shell"><h2><small>${kisi(v)}</small>${v.metin}</h2>${siklar(v.sec, v.dogru, c)}</aside></div>
      ${bitti ? `<div class="feedback" role="status">${sonuc(c, v.dogru)}<h2>${v.tani}</h2><div class="lesson bir"><p>${v.aciklama}</p></div><div class="fbtn"><button class="primary" data-ogit="1">${t("Sonraki EKG", "Next ECG")}</button><button class="soft" data-okart>${ik("kitap")}${t("Kaba yaklaşım", "Quick approach")}: ${grupBul(konuGrup(v.konu)).ad}</button></div></div>` : ""}
      <div class="progressRow"><span>${n} / ${B.length} ${t("EKG", "ECGs")}</span><progress value="${n}" max="${B.length}"></progress><span>${d} ${t("doğru", "correct")}</span></div>`;
    ekgKur(EKG.build(EKG.coz(v.ekg), v.no), { mark: bitti ? v.mark : {}, pmark: bitti && !!v.pm });
  }
  function ornekGit(no) { on = no; adres(`ornek-${no}`); ciz(); scrollTo(0, 0); }
  function ornekSira(yon) {
    if (!L.length) return;
    const i = L.indexOf(B[on - 1]);
    if (i >= 0) return ornekGit(L[(i + yon + L.length) % L.length].no);
    ornekGit((yon > 0 ? L.find((x) => x.no > on) || L[0] : L.findLast((x) => x.no < on) || L[L.length - 1]).no);
  }
  function ornekRastgele() {
    const diger = L.filter((x) => x.no !== on), yeni = diger.filter(bosMu);
    if (diger.length) ornekGit(rastgele(yeni.length ? yeni : diger).no);
  }
  function ornekListe() {
    const d = diyalog(t("EKG listesi", "ECG list"), "<div></div>"), ek = $(".modalBody", d).lastElementChild;
    const konular = [...new Set(B.map((x) => x.konu))].sort((a, b) => konuAd(a).localeCompare(konuAd(b), t("tr", "en")));
    const cip = (k, v, ad, sec) => `<button class="soft" data-f="${k}" data-v="${v}" aria-pressed="${sec}">${ad}</button>`;
    const doldur = () => {
      suz();
      ek.innerHTML = `<div class="cips">${cip("konu", "", t("Bütün konular", "All topics"), !F.konu.length)}${konular.map((k) => cip("konu", k, `${konuAd(k)} (${B.filter((x) => x.konu === k).length})`, F.konu.includes(k))).join("")}</div>
        <div class="cips">${[1, 2, 3].map((z) => cip("zor", z, ZOR[z], F.zor === z)).join("")}${cip("durum", "bos", COZMEDIM, F.durum === "bos")}${cip("durum", "yanlis", YANLISLAR, F.durum === "yanlis")}</div>
        <div class="arabar"><span>${L.length ? `${L.length} ${t("EKG", "ECGs")}` : t("Bu seçime uyan EKG yok.", "No ECG matches this selection.")}</span>${L.length ? `<button class="primary" data-basla>${t("Çözmeye başla", "Start")}</button>` : ""}</div>
        <div class="caselist">${L.map((x) => `<button data-no="${x.no}" class="${x.no === on ? "current" : ""}"><span>${String(x.no).padStart(3, "0")}</span><div>${bosMu(x) ? x.metin : x.tani}<small>${kisi(x)}${bosMu(x) ? "" : `. ${x.metin}`}</small></div>${durumIk(oc[x.no], x.dogru)}</button>`).join("")}</div>`;
    };
    doldur();
    ek.onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const { f, v, no } = b.dataset;
      if (f === "konu") F.konu = !v ? [] : F.konu.includes(v) ? F.konu.filter((k) => k !== v) : [...F.konu, v];
      if (f === "zor") F.zor = F.zor === +v ? 0 : +v;
      if (f === "durum") F.durum = F.durum === v ? "" : v;
      if (f) return doldur();
      on = no ? +no : (L.find(bosMu) || L[0]).no;
      d.close();
      scrollTo(0, 0);
    };
    d.addEventListener("close", () => { if (!L.length) { F = { konu: [], zor: 0, durum: "" }; suz(); } if (sekme === "ornek") { adres(`ornek-${on}`); ciz(); } });
  }

  // ---------- Ortak
  const KAYNAK = [
    [t("ESC 2023: akut koroner sendromlar", "ESC 2023: acute coronary syndromes"), "https://doi.org/10.1093/eurheartj/ehad191"],
    [t("AHA 2025: erişkin ileri yaşam desteği", "AHA 2025: adult advanced life support"), "https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support"],
    [t("AHA 2025: acil algoritmalar", "AHA 2025: emergency algorithms"), "https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/algorithms"],
    [t("AHA 2025: özel durumlar ve toksikoloji", "AHA 2025: special circumstances and toxicology"), "https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-and-pediatric-special-circumstances-of-resuscitation"],
    [t("ESC 2019: supraventriküler taşikardiler", "ESC 2019: supraventricular tachycardias"), "https://doi.org/10.1093/eurheartj/ehz467"],
    [t("ACC/AHA 2023: atriyal fibrilasyon", "ACC/AHA 2023: atrial fibrillation"), "https://doi.org/10.1016/j.jacc.2023.08.017"],
    [t("ESC 2022: ventriküler aritmiler", "ESC 2022: ventricular arrhythmias"), "https://doi.org/10.1093/eurheartj/ehac262"],
    [t("HRS/EHRA 2019: geniş QRS ayırıcı tanısı", "HRS/EHRA 2019: differential diagnosis of wide QRS"), "https://pmc.ncbi.nlm.nih.gov/articles/PMC7967791/"],
    [t("ACC/AHA/HRS 2018: bradikardi ve bloklar", "ACC/AHA/HRS 2018: bradycardia and blocks"), "https://www.acc.org/-/media/Non-Clinical/Files-PDFs-Excel-MS-Word-etc/Guidelines/2018/Guidelines_Made_Simple_2018_Bradycardia.pdf"],
    [t("UK Kidney Association: hiperkalemi", "UK Kidney Association: hyperkalaemia"), "https://guidelines.ukkidney.org/hyperkalaemia/"],
    [t("ESC 2019: pulmoner emboli", "ESC 2019: pulmonary embolism"), "https://doi.org/10.1093/eurheartj/ehz405"],
    [t("ESC 2025: miyokardit ve perikardit", "ESC 2025: myocarditis and pericarditis"), "https://www.escardio.org/news/news-room/congress-news/2025-guidelines-myocarditis-pericarditis/"],
  ];
  const kaynaklar = () => diyalog(t("Kaynaklar", "Sources"), `<div class="links">${KAYNAK.map(([a, u]) => `<a href="${u}" target="_blank" rel="noreferrer">${a}</a>`).join("")}</div><p class="fine">${t("Hastalar, görselleri ve EKG'ler kurgusaldır; öğrenci eğitimi içindir. Gerçek hastada kıdemli hekim desteği ve kurumun güncel protokolü esastır.", "The patients, their images and the ECGs are fictional and for student teaching. With real patients, senior support and your institution's current protocol take precedence.")}</p>`);

  function ciz() {
    temizle.forEach((f) => f());
    temizle = [];
    if (sekme === "sim") simCiz(); else if (sekme === "yaklasim") yaklasimCiz(); else ornekAc();
  }
  function ac(s) {
    sekme = s;
    $$("nav button").forEach((b) => (b.dataset.sekme === s ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")));
    adres(s === "sim" ? `sim-${V[si].id}` : s === "yaklasim" ? `yaklasim-${yg}` : on ? `ornek-${on}` : "ornek");
    ciz();
    scrollTo(0, 0);
  }
  function cevapla(k) {
    if (sekme === "sim") { const v = V[si]; if (sc[v.id] != null) return; sc[v.id] = k; yaz(SK, sc); }
    else if (sekme === "ornek" && B) { if (oc[on] != null) return; oc[on] = k; yaz(OK, oc); }
    else return;
    const y = scrollY;
    ciz();
    scrollTo(0, y);
    $(".feedback", main)?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  }

  const ISLEM = {
    sekme: (x) => ac(x), s: (x) => cevapla(+x), git: (x) => simGit(si + +x), rast: simRastgele, liste: simListe, kart: () => kart(V[si].g), ozet, kaynak: kaynaklar,
    ileri: () => { for (let i = 1; i < V.length; i++) if (sc[V[(si + i) % V.length].id] == null) return simGit(si + i); ozet(); },
    tekrar: () => { if (sekme === "sim") { delete sc[V[si].id]; yaz(SK, sc); } else { delete oc[on]; yaz(OK, oc); } ciz(); },
    yg: (x) => { const y = scrollY; yg = x; adres(`yaklasim-${x}`); ciz(); scrollTo(0, y); }, h: (x) => haritaCiz(+x),
    coz: () => { const l = V.filter((v) => v.g === yg); si = V.indexOf(l.find((v) => sc[v.id] == null) || l[0]); ac("sim"); },
    konu: (x) => { F = { konu: x.split("|"), zor: 0, durum: "" }; if (B) { suz(); on = (L.find(bosMu) || L[0]).no; } ac("ornek"); },
    ogit: (x) => ornekSira(+x), orast: ornekRastgele, oliste: ornekListe, okart: () => kart(konuGrup(B[on - 1].konu)),
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || b.closest("dialog")) return;
    for (const k in b.dataset) if (ISLEM[k]) return ISLEM[k](b.dataset[k]);
  });
  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("input,dialog") || $("dialog[open]")) return;
    const yon = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (yon && sekme === "sim") return simGit(si + yon);
    if (yon && sekme === "ornek" && B) return ornekSira(yon);
    const k = e.key.length === 1 ? Math.max("abcd".indexOf(e.key.toLowerCase()), "1234".indexOf(e.key)) : -1;
    if (k >= 0) cevapla(k);
  });
  function basla() {
    const [s, ...r] = decodeURIComponent(location.hash.slice(1)).split("-"), x = r.join("-");
    if (s === "yaklasim") { if (grupBul(x)) yg = x; return ac(s); }
    if (s === "ornek") { if (+x >= 1 && +x <= 500) on = +x; return ac(s); }
    const i = V.findIndex((v) => v.id === x);
    si = i >= 0 ? i : Math.max(0, V.findIndex((v) => sc[v.id] == null));
    ac("sim");
  }

  if (gomulu) document.body.classList.add("gomulu");
  if (ONIZLEME) $(".joinbtn").style.visibility = "hidden";
  $$("[data-ik]").forEach((x) => x.insertAdjacentHTML("afterbegin", ik(x.dataset.ik)));
  addEventListener("hashchange", basla);
  basla();
  document.fonts?.ready.then(ciz);
})();
