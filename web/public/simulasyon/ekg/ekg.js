/* 12 derivasyonlu sentetik EKG üreteci (NEÜ Kardiyoloji · EKG Odası)
   Bağımsız derivasyonlar: I, II, V1–V6. III, aVR, aVL, aVF Einthoven/Goldberger ile hesaplanır,
   bu yüzden ekstremite derivasyonları her zaman birbiriyle tutarlıdır.
   Bir vuru tanımı (derivasyon başına): [q, r, s, j, st, t] mV
     j: J noktası düzeyi, st: T'den hemen önceki ST düzeyi, t: T tepe genliği
   ya da { c:[[zaman sn, sigma sn, mV], ...], j, st, t } (geniş/özel QRS). */
(function (g) {
  const SRC = ["I", "II", "V1", "V2", "V3", "V4", "V5", "V6"];
  const LEADS = ["I", "II", "III", "aVR", "aVL", "aVF", "V1", "V2", "V3", "V4", "V5", "V6"];
  const FS = 500, DUR = 10;
  const NORMAL = {
    I: [-0.04, 0.62, -0.08, 0, 0.01, 0.2], II: [-0.07, 1.0, -0.14, 0, 0.02, 0.28],
    V1: [0, 0.2, -0.85, 0.02, 0.03, 0.04], V2: [0, 0.38, -1.25, 0.05, 0.09, 0.4], V3: [0, 0.72, -0.9, 0.04, 0.07, 0.42],
    V4: [-0.05, 1.3, -0.5, 0.02, 0.04, 0.38], V5: [-0.09, 1.25, -0.2, 0, 0.02, 0.3], V6: [-0.09, 0.95, -0.08, 0, 0.01, 0.22],
  };
  const P = { I: [0, 0.07], II: [0, 0.14], V1: [0.05, -0.04], V2: [0, 0.06], V3: [0, 0.06], V4: [0, 0.06], V5: [0, 0.06], V6: [0, 0.06] };
  const gs = (d, s) => { const x = d / s; return x > -5 && x < 5 ? Math.exp(-0.5 * x * x) : 0; };
  const sm = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  // Tekrarlanabilir rastgelelik: aynı vaka her açılışta aynı EKG'yi gösterir.
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /** m: { L:{I:..}, w: QRS genişlik çarpanı, qt: QT sn, tw: T genişlik sn, pr: PR düzeyi (mV, derivasyon başına), u, kb: STEMI kubbesi } */
  function beatInto(buf, li, t0, m, scale) {
    const d = m.L[SRC[li]] || NORMAL[SRC[li]], w = m.w || 1, arr = Array.isArray(d);
    const comps = arr ? [[-0.024 * w, 0.0075 * w, d[0]], [0, 0.0095 * w, d[1]], [0.026 * w, 0.0095 * w, d[2]]] : d.c;
    const j = arr ? d[3] : d.j || 0, st = arr ? d[4] : d.st || 0, T = arr ? d[5] : d.t || 0;
    const qEnd = m.je || (arr ? 0.045 * w : 0.045 * w), qt = m.qt || 0.39, tw = (d.tw || m.tw || 0.042), tp = qt - 0.045 - 2 * tw * 0.8 + tw * 0.2;
    const a = Math.max(0, Math.floor((t0 - 0.16) * FS)), b = Math.min(buf.length, Math.ceil((t0 + Math.max(qt + 0.28, 0.6)) * FS));
    for (let i = a; i < b; i++) {
      const x = i / FS - t0; let v = 0;
      for (const [o, s, h] of comps) v += h * gs(x - o, s);
      const tau = x - qEnd;
      if (tau > -0.03) {
        const k = Math.max(0.03, tp - qEnd - 1.3 * tw), lv = j + (st - j) * sm(tau / k);
        v += lv * sm((tau + 0.03) / 0.034) * (1 - sm((x - (tp - 0.6 * tw)) / (2.4 * tw)));
      }
      // m.kb: STEMI kubbesi; T, J noktasından başlayarak ST ile tek yay hâlinde yükselir.
      v += T * gs(x - tp, x < tp ? tw * (m.kb ? 2.15 : 1.25) : tw * 0.85) * (m.kb && x < tp ? sm(tau / 0.05 + 0.4) : 1);
      if (m.x && m.x[SRC[li]]) for (const [o, s, h] of m.x[SRC[li]]) v += h * gs(x - o, s);
      if (m.u && m.u[SRC[li]]) v += m.u[SRC[li]] * gs(x - (tp + 0.17), 0.036);
      buf[i] += v * scale;
    }
  }
  function pOzel(buf, li, t0, c) {
    for (const [o, s, h] of c[SRC[li]] || []) { const a = Math.max(0, Math.floor((t0 + o - 5 * s) * FS)), b = Math.min(buf.length, Math.ceil((t0 + o + 5 * s) * FS)); for (let i = a; i < b; i++) buf[i] += h * gs(i / FS - t0 - o, s); }
  }
  function pInto(buf, li, t0, amp, dep, prEnd) {
    const [neg, pos] = P[SRC[li]], bi = SRC[li] === "V1", k = amp[SRC[li]] ?? amp.all ?? 1;
    const a = Math.max(0, Math.floor((t0 - 0.1) * FS)), b = Math.min(buf.length, Math.ceil((t0 + 0.4) * FS));
    for (let i = a; i < b; i++) {
      const x = i / FS - t0;
      buf[i] += bi ? k * (neg * gs(x + 0.018, 0.014) + pos * gs(x - 0.018, 0.016)) : k * (neg + pos) * gs(x, 0.021);
      if (dep && dep[SRC[li]]) buf[i] += dep[SRC[li]] * sm((x - 0.015) / 0.03) * (1 - sm((x - prEnd + 0.055) / 0.03));
    }
  }
  /** spec.ritim(ctx) olay üretir: ctx.P(t, {amp, dep, pr}), ctx.B(t, morph, scale); spec.zemin(lead, t) sürekli dalga (f, F, VF) */
  function build(spec, seed) {
    const R = rng(seed || 7), n = FS * DUR, S = SRC.map(() => new Float32Array(n)), beats = [], ps = [];
    const ctx = { R, dur: DUR, rnd: (a, b) => a + (b - a) * R(), P: (t, o) => { o = o || {}; ps.push(t); S.forEach((b, i) => o.c ? pOzel(b, i, t, o.c) : pInto(b, i, t, o.amp || { all: 1 }, o.dep, o.pr || 0.16)); }, B: (t, m, sc) => { beats.push(t); S.forEach((b, i) => beatInto(b, i, t, m, sc == null ? 1 : sc)); } };
    spec.ritim(ctx);
    if (spec.zemin) S.forEach((b, i) => { for (let k = 0; k < n; k++) b[k] += spec.zemin(SRC[i], k / FS); });
    const N = rng((seed || 7) + 91);
    S.forEach((b, i) => { const ph = N() * 6.3, f = 0.22 + 0.06 * N(); let lp = 0; for (let k = 0; k < n; k++) { lp += (N() - 0.5 - lp) * 0.35; b[k] += (spec.sal ?? 0.018) * Math.sin(ph + 6.283 * f * (k / FS)) + lp * (spec.gur ?? 0.022); } });
    const o = {}; SRC.forEach((l, i) => (o[l] = S[i]));
    const mix = (fn) => { const r = new Float32Array(n); for (let k = 0; k < n; k++) r[k] = fn(o.I[k], o.II[k]); return r; };
    o.III = mix((a, b) => b - a); o.aVR = mix((a, b) => -(a + b) / 2); o.aVL = mix((a, b) => a - b / 2); o.aVF = mix((a, b) => b - a / 2);
    return { s: o, beats, ps, fs: FS, dur: DUR };
  }

  // ---- Hazır olay listesi (EKG bankası): { m:[vuru], p:[P biçimi], o:[["B",t,vuru,ölçek]|["P",t,biçim]], z:[zemin], sal, gur }
  // Zemin: sürekli dalgalar. a: derivasyon başına genlik, f: derivasyon başına faz, t: [başlangıç, bitiş] sn
  const ZEMIN = {
    af: (z, L, t) => (z.a[L] || 0) * (Math.sin(38.6 * t + z.s) + 0.7 * Math.sin(48.5 * t + 1.3 * z.s) + 0.5 * Math.sin(33.4 * t + 2.1)) * (0.75 + 0.25 * Math.sin(1.9 * t + z.s)),
    fl: (z, L, t) => { let ph = ((t - z.s) / z.c) % 1; if (ph < 0) ph += 1; if (L === "V1") return (z.a.V1 || 0) * Math.exp(-0.5 * ((ph - 0.8) / 0.09) ** 2); return (z.a[L] || 0) * ((ph < 0.68 ? ph / 0.68 : (1 - ph) / 0.32) - 0.5); },
    vf: (z, L, t) => { const s = (z.f[L] || 0) + z.s, a = 0.55 + 0.3 * Math.sin(1.3 * t + s) + 0.15 * Math.sin(2.9 * t); return (z.a[L] || 0) * a * 0.55 * (Math.sin(29.5 * t + s + 1.9 * Math.sin(1.9 * t + s)) + 0.65 * Math.sin(39.6 * t + 2 * s + 1.4 * Math.sin(2.7 * t)) + 0.4 * Math.sin(19.5 * t + 3 * s)); },
    td: (z, L, t) => { const u = t - z.t[0], ph = 6.283 * z.h * u + 0.7 * Math.sin(1.7 * t), e = Math.sin(Math.PI * u / z.c + (z.f[L] || 0) + 0.35); return (z.a[L] || 0) * (e * (Math.sin(ph) + 0.25 * Math.sin(2 * ph + 0.7)) + 0.24 * Math.cos(ph + 0.4)); },
    sb: (z, L, t) => (z.a[L] || 0) * Math.sin(314.159 * t + 1.1 * SRC.indexOf(L)), // 50 Hz şebeke
    tr: (z, L, t) => (z.a[L] || 0) * (Math.sin(6.283 * z.h * t + z.s) + 0.45 * Math.sin(12.566 * z.h * t + 1.1) + 0.25 * Math.sin(17 * t)) * (0.7 + 0.3 * Math.sin(2.3 * t + z.s)),
  };
  function coz(b) {
    return {
      sal: b.sal, gur: b.gur,
      ritim: (x) => { for (const [k, t, i, s] of b.o) k === "P" ? x.P(t, b.p[i || 0]) : x.B(t, b.m[i || 0], s); },
      zemin: b.z && b.z.length ? (L, t) => { let v = 0; for (const z of b.z) { const w = z.t || [-1, 99]; if (t >= w[0] && t < w[1]) v += ZEMIN[z.k](z, L, t) * Math.min(1, (t - w[0]) * 5); } return v; } : null,
    };
  }

  const ROWS = [["I", "aVR", "V1", "V4"], ["II", "aVL", "V2", "V5"], ["III", "aVF", "V3", "V6"]];
  // Sayfa dili İngilizceyse (html lang) derivasyon adları ve kâğıt yazıları İngilizce
  const ing = () => g.document?.documentElement.lang === "en";
  const nm = (l) => (ing() ? l : l === "I" ? "DI" : l === "II" ? "DII" : l === "III" ? "DIII" : l);
  /** Kâğıda çizer: 25 mm/sn, 10 mm/mV. mm: piksel/mm. mark: {lead: {c:'renk', t:'etiket'}} */
  /** Kâğıda çizer. o: {en: genişlik px, dar: telefon düzeni, mark: {derivasyon: {c, t}}, pmark: P işaretleri, tek: tek derivasyon, sure, t0} */
  function kagit(cv, e, o) {
    const tek = o.tek, sure = o.sure || DUR, W = tek ? 13 + sure * 25 : o.dar ? 138 : 264, H = tek ? o.boy || 38 : o.dar ? 190 : 117;
    const dpr = Math.min(3, Math.max(2, g.devicePixelRatio || 1)), L = o.en / W, k = Math.ceil(o.en * dpr) / W;
    cv.width = Math.ceil(o.en * dpr); cv.height = Math.round(H * k); cv.style.width = o.en + "px"; cv.style.height = H * L + "px";
    const c = cv.getContext("2d"); c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = "#fffafa"; c.fillRect(0, 0, W, H);
    for (const [step, col, lw] of [[1, "#f5cecf", 0.13], [5, "#eca4a7", 0.22]]) { if (step * L < 1.6) continue; c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let x = 0; x <= W; x += step) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = 0; y <= H; y += step) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke(); }
    c.lineJoin = "round"; c.lineCap = "round";
    const mark = o.mark || {}, pt = Math.max(3.4, 12.8 / L), YAZI = '"Inter Variable", Inter, NeuSans, Arial, sans-serif';
    const parca = (l, x, y, t0, dt, ilk, serit) => {
      const m = serit ? null : mark[l], w = dt * 25, s = e.s[l], a = Math.round(t0 * FS), n = Math.round(dt * FS);
      if (m) { c.fillStyle = m.c + "26"; c.fillRect(x + 0.2, y - 13.4, w - 0.4, 26); c.strokeStyle = m.c; c.lineWidth = 0.42; c.strokeRect(x + 0.2, y - 13.4, w - 0.4, 26); }
      c.strokeStyle = "#101925"; c.lineWidth = Math.max(0.3, 1.1 / L); c.beginPath();
      if (ilk) { c.moveTo(1.2, y); c.lineTo(2.8, y); c.lineTo(2.8, y - 10); c.lineTo(7.8, y - 10); c.lineTo(7.8, y); c.lineTo(10, y); } else { c.moveTo(x, y - 3.4); c.lineTo(x, y + 3.4); }
      c.stroke(); c.lineWidth = Math.max(0.34, 1.23 / L); c.beginPath();
      const ust = serit ? 1.75 : 2.3, alt = serit && !tek ? -1.35 : -2.1;
      for (let i = 0; i <= n && a + i < s.length; i++) { const yy = y - Math.max(alt, Math.min(ust, s[a + i])) * 10; i ? c.lineTo(x + (i * 25) / FS, yy) : c.moveTo(x, yy); }
      c.stroke();
      const lx = x + 1.3, ly = y - (serit ? 9.2 : 9.4); c.font = `700 ${pt}px ${YAZI}`; c.lineWidth = 1; c.strokeStyle = "#fffafa"; c.fillStyle = m ? m.c : "#111d28";
      c.strokeText(nm(l), lx, ly); c.fillText(nm(l), lx, ly);
      if (m && m.t) { const w0 = c.measureText(nm(l)).width, p2 = pt * 0.78; c.font = `650 ${p2}px ${YAZI}`; const tw = c.measureText(m.t).width; c.fillStyle = m.c; c.beginPath(); c.roundRect(lx + w0 + 1.6, ly - pt * 0.86, tw + 2.4, pt * 1.12, 1.1); c.fill(); c.fillStyle = "#fff"; c.fillText(m.t, lx + w0 + 2.8, ly - pt * 0.06); }
    };
    if (tek) { parca(tek, 11, o.boy ? H * 0.62 : 22, o.t0 || 0, sure, true, true); return; }
    let yS = 103;
    if (o.dar) { for (let r = 0; r < 6; r++) for (let q = 0; q < 2; q++) parca(LEADS[r + q * 6], 11 + 62.5 * q, 20 + 25.5 * r, q * 5 + Math.floor(r / 3) * 2.5, 2.5, !q); yS = 175; parca("II", 11, yS, 0, 5, true, true); }
    else { ROWS.forEach((r, i) => r.forEach((l, q) => parca(l, 11 + q * 62.5, 21 + 27 * i, q * 2.5, 2.5, !q))); parca("II", 11, yS, 0, DUR, true, true); }
    if (o.pmark && e.ps) { c.fillStyle = "#1668c7"; const son = o.dar ? 5 : DUR; for (const t of e.ps) { if (t < 0 || t > son) continue; const x = 11 + t * 25; c.beginPath(); c.moveTo(x - 1.1, yS + 9); c.lineTo(x + 1.1, yS + 9); c.lineTo(x, yS + 6.9); c.fill(); } c.font = `700 3.6px ${YAZI}`; c.fillText("P", 6.5, yS + 9.2); }
    c.font = `500 ${Math.max(2.5, 9 / L)}px ${YAZI}`; c.fillStyle = "#8a4b4e"; c.textAlign = "right"; c.fillText(ing() ? "25 mm/s · 10 mm/mV · synthetic ECG" : "25 mm/sn · 10 mm/mV · sentetik EKG", W - 2, H - 1.6); c.textAlign = "left";
  }
  /** Tek vuruluk patern (kendi çizimimiz). d: {n: [[sn, mV]…], s: [renkli bölümün başı, sonu], j: J noktası oku}; noktalar taşmadan yumuşatılır (Fritsch–Carlson). */
  function desen(cv, d, o) {
    const W = 24, H = 22, dpr = Math.min(3, Math.max(2, g.devicePixelRatio || 1)), L = o.en / W, k = Math.ceil(o.en * dpr) / W, n = d.n;
    cv.width = Math.ceil(o.en * dpr); cv.height = Math.round(H * k); cv.style.width = o.en + "px"; cv.style.height = H * L + "px";
    const c = cv.getContext("2d"); c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = "#fffafa"; c.fillRect(0, 0, W, H);
    for (const [step, col, lw] of [[1, "#f5cecf", 0.06], [5, "#eca4a7", 0.11]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let x = 0; x <= W; x += step) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = 0; y <= H; y += step) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke(); }
    const e = n.slice(1).map((p, i) => (p[1] - n[i][1]) / (p[0] - n[i][0])), m = n.map((_, i) => (i === 0 ? e[0] : i === n.length - 1 ? e[i - 1] : e[i - 1] * e[i] <= 0 ? 0 : (e[i - 1] + e[i]) / 2));
    e.forEach((s, i) => { if (!s) { m[i] = m[i + 1] = 0; return; } const a = m[i] / s, b = m[i + 1] / s, h = Math.hypot(a, b); if (h > 3) { m[i] = (3 * a * s) / h; m[i + 1] = (3 * b * s) / h; } });
    const f = (t) => { let i = 0; while (i < n.length - 2 && t > n[i + 1][0]) i++; const h = n[i + 1][0] - n[i][0], u = Math.max(0, Math.min(1, (t - n[i][0]) / h)), v = u * u, w = v * u; return (2 * w - 3 * v + 1) * n[i][1] + (w - 2 * v + u) * h * m[i] + (3 * v - 2 * w) * n[i + 1][1] + (w - v) * h * m[i + 1]; };
    const tepe = Math.max(...n.map((p) => p[1])), dip = Math.min(...n.map((p) => p[1])), y0 = (H + (tepe + dip) * 10) / 2;
    const vurgu = d.yon === -1 ? "#1458b8" : "#d0213b";
    if (d.yon) { // harita örneği: izoelektrik çizgi, ST alanı, derivasyon adı ve yön
      c.fillStyle = d.yon === -1 ? "rgba(20,88,184,.2)" : "rgba(208,33,59,.18)"; c.beginPath(); c.moveTo(d.s[0] * 25, y0); for (let t = d.s[0]; t <= d.s[1]; t += 0.004) c.lineTo(t * 25, y0 - f(t) * 10); c.lineTo(d.s[1] * 25, y0); c.fill();
      c.strokeStyle = "#56616f"; c.lineWidth = 1.1 / L; c.setLineDash([0.55, 0.45]); c.beginPath(); c.moveTo(0.5, y0); c.lineTo(W - 0.5, y0); c.stroke(); c.setLineDash([]);
      c.textBaseline = "top"; c.font = `700 ${Math.min(1.9, 17 / L)}px "Inter Variable", Inter, Arial, sans-serif`; c.fillStyle = "#101925"; c.fillText(d.l === "V4R" ? "V4R" : nm(d.l), 0.9, 0.9); c.fillStyle = vurgu; c.textAlign = "right"; c.fillText(d.yon === -1 ? "ST ↓" : "ST ↑", W - 0.9, 0.9); c.textAlign = "left"; c.textBaseline = "alphabetic";
    }
    c.lineJoin = c.lineCap = "round"; c.lineWidth = 2.3 / L;
    const yol = (a, b, renk) => { c.strokeStyle = renk; c.beginPath(); for (let t = a; t <= b + 1e-6; t += 0.002) { const x = t * 25, y = y0 - f(t) * 10; t === a ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); };
    yol(0.02, 0.94, "#101925"); if (d.s) yol(d.s[0], d.s[1], vurgu);
    if (d.j) { const x = d.j * 25 + 0.25, y = y0 - f(d.j) * 10 + 0.45; c.strokeStyle = c.fillStyle = "#101925"; c.lineWidth = 1.6 / L; c.beginPath(); c.moveTo(x + 1.5, y + 2.3); c.lineTo(x, y); c.moveTo(x + 0.1, y + 1.1); c.lineTo(x, y); c.lineTo(x + 1, y + 0.55); c.stroke(); c.font = `600 ${Math.max(1, 13 / L)}px "Inter Variable", Inter, Arial, sans-serif`; c.fillText(ing() ? "J point" : "J noktası", x + 1, y + 3.7); }
  }
  g.EKG = { build, kagit, desen, coz, NORMAL, SRC, LEADS, nm, FS, DUR };
})(window);
