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

  /** m: { L:{I:..}, w: QRS genişlik çarpanı, qt: QT sn, tw: T genişlik sn, pr: PR düzeyi (mV, derivasyon başına), u } */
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
      v += T * gs(x - tp, x < tp ? tw * 1.25 : tw * 0.85);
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

  const PAPER = { bg: "#fff6f3", g1: "rgba(226,96,96,.22)", g2: "rgba(214,60,60,.46)", ink: "#15161a" };
  const ROWS = [["I", "aVR", "V1", "V4"], ["II", "aVL", "V2", "V5"], ["III", "aVF", "V3", "V6"]];
  const nm = (l) => (l === "I" ? "DI" : l === "II" ? "DII" : l === "III" ? "DIII" : l);
  /** Kâğıda çizer: 25 mm/sn, 10 mm/mV. mm: piksel/mm. mark: {lead: {c:'renk', t:'etiket'}} */
  function draw(cv, e, opt) {
    const mm = opt.mm, rowH = opt.rowH || 27, W = 256, rows = opt.strip ? 1 : 4, H = opt.strip ? 26 : rowH * 3 + 26 + 6, dpr = Math.min(3, g.devicePixelRatio || 1);
    cv.width = Math.round(W * mm * dpr); cv.height = Math.round(H * mm * dpr); cv.style.width = W * mm + "px"; cv.style.height = H * mm + "px";
    const c = cv.getContext("2d"); c.setTransform(dpr * mm, 0, 0, dpr * mm, 0, 0); c.fillStyle = PAPER.bg; c.fillRect(0, 0, W, H);
    for (const [step, col, lw] of [[1, PAPER.g1, 0.1], [5, PAPER.g2, 0.16]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let x = 0; x <= W; x += step) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = 0; y <= H; y += step) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke(); }
    const X0 = 5, mark = opt.mark || {}, cell = 62.5;
    c.lineJoin = "round"; c.lineCap = "round";
    const seg = (sig, t0, t1, x0, y0, lo, hi) => { c.beginPath(); const a = Math.floor(t0 * FS), b = Math.min(sig.length - 1, Math.floor(t1 * FS)); for (let i = a; i <= b; i++) { let v = Math.max(lo, Math.min(hi, sig[i])); const x = x0 + ((i - a) / FS) * 25, y = y0 - v * 10; i === a ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); };
    const label = (t, x, y, col) => { c.font = "700 4px NeuSans, Inter, Arial, sans-serif"; const w = c.measureText(t).width; c.fillStyle = "rgba(255,246,243,.86)"; c.fillRect(x - 0.6, y - 3.7, w + 1.2, 4.7); c.fillStyle = col || PAPER.ink; c.fillText(t, x, y); return w; };
    const list = opt.strip ? [] : ROWS;
    list.forEach((r, ri) => r.forEach((l, ci) => {
      const x0 = X0 + ci * cell, y0 = rowH * ri + 17.5, m = mark[l];
      if (m) { c.fillStyle = m.c + "26"; c.fillRect(x0 + 0.4, rowH * ri + 1.2, cell - 0.8, rowH - 1.2); c.strokeStyle = m.c; c.lineWidth = 0.35; c.strokeRect(x0 + 0.4, rowH * ri + 1.2, cell - 0.8, rowH - 1.2); }
      c.strokeStyle = PAPER.ink; c.lineWidth = 0.32; seg(e.s[l], ci * 2.5, (ci + 1) * 2.5 - 0.01, x0, y0, -2.1, 2.3);
      if (ci) { c.lineWidth = 0.3; c.beginPath(); c.moveTo(x0, y0 - 3); c.lineTo(x0, y0 + 3); c.stroke(); }
      const w = label(nm(l), x0 + 1.6, rowH * ri + 6.4); if (m && m.t) { c.font = "700 3.2px NeuSans, Inter, Arial, sans-serif"; const tw = c.measureText(m.t).width; c.fillStyle = m.c; c.beginPath(); c.roundRect(x0 + 3.6 + w, rowH * ri + 2.6, tw + 2.4, 4.6, 1.2); c.fill(); c.fillStyle = "#fff"; c.fillText(m.t, x0 + 4.8 + w, rowH * ri + 6.05); }
    }));
    const yR = opt.strip ? 16 : rowH * 3 + 16, sl = opt.stripLead || "II"; c.strokeStyle = PAPER.ink; c.lineWidth = 0.32; seg(e.s[sl], 0, DUR, X0, yR, -1.4, 1.75); label(nm(sl), X0 + 1.6, yR - 9.4);
    if (opt.pmark) { c.fillStyle = "#1f62d6"; for (const t of e.ps) { const x = X0 + t * 25; if (x < X0 || x > W - 1) continue; c.beginPath(); c.moveTo(x - 1, yR + 6.2); c.lineTo(x + 1, yR + 6.2); c.lineTo(x, yR + 4.4); c.fill(); } c.font = "700 3px NeuSans, Inter, Arial, sans-serif"; c.fillText("P", X0 - 3, yR + 7); }
    // kalibrasyon ve yazı
    if (!opt.strip) { c.lineWidth = 0.3; for (let r = 0; r < 3; r++) { const y0 = rowH * r + 17.5; c.beginPath(); c.moveTo(0.3, y0); c.lineTo(1, y0); c.lineTo(1, y0 - 10); c.lineTo(4, y0 - 10); c.lineTo(4, y0); c.lineTo(4.7, y0); c.stroke(); } }
    c.font = "500 2.7px NeuSans, Inter, Arial, sans-serif"; c.fillStyle = "#7d3b3b"; c.fillText("25 mm/sn · 10 mm/mV · eğitim amaçlı sentetik EKG", X0 + 1.6, H - 1.4);
  }
  g.EKG = { build, draw, coz, NORMAL, SRC, LEADS, nm, FS, DUR };
})(window);
