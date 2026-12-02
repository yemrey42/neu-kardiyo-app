/** Klinik çalışma kartları için konuya uygun, elle çizilmiş SVG görseller. */

const HEART =
  "M0 38 C-26 20 -34 -4 -18 -14 C-8 -20 -2 -14 0 -8 C2 -14 8 -20 18 -14 C34 -4 26 20 0 38 Z";

type Tone = { from: string; to: string; ink: string; soft: string };

const TONES: Record<string, Tone> = {
  "ivig-eko": { from: "#ecfeff", to: "#cffafe", ink: "#0e7490", soft: "#67e8f9" },
  "h-type-ht": { from: "#fff1f2", to: "#ffe4e6", ink: "#be123c", soft: "#fda4af" },
  "av-blok-pacing": { from: "#f5f3ff", to: "#ede9fe", ink: "#6d28d9", soft: "#c4b5fd" },
  "afmr-tee-gls": { from: "#eff6ff", to: "#dbeafe", ink: "#1d4ed8", soft: "#93c5fd" },
  "kv-ablasyon-tee-gls": { from: "#fffbeb", to: "#fef3c7", ink: "#b45309", soft: "#fcd34d" },
  "pbmv-rv-pa": { from: "#f8fafc", to: "#e2e8f0", ink: "#475569", soft: "#cbd5e1" },
};

function Heart({ x, y, s = 1, t }: { x: number; y: number; s?: number; t: Tone }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={HEART} fill="#ef4444" opacity="0.9" />
      <path d="M-14 -6 C-18 0 -16 8 -10 14" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.55" />
      <path d={HEART} fill="none" stroke={t.ink} strokeOpacity="0.25" strokeWidth="1.5" />
    </g>
  );
}

function Ivig({ t }: { t: Tone }) {
  return (
    <>
      {/* IV torbası */}
      <rect x="60" y="14" width="44" height="58" rx="10" fill="#fff" stroke={t.ink} strokeWidth="2.5" />
      <rect x="64" y="36" width="36" height="32" rx="7" fill={t.soft} opacity="0.7" />
      <text x="82" y="57" textAnchor="middle" fontSize="11" fontWeight="700" fill={t.ink}>IVIG</text>
      <rect x="77" y="8" width="10" height="8" rx="2" fill={t.ink} />
      <path d="M82 72 v10 M78 82 h8 v10 h-8z" stroke={t.ink} strokeWidth="2.5" fill="#fff" />
      <path d="M82 92 C82 118 140 118 158 96" stroke={t.ink} strokeWidth="2.5" fill="none" strokeDasharray="1 5" strokeLinecap="round" />
      <Heart x={190} y={70} s={1.25} t={t} />
      {/* GLS strain eğrisi */}
      <rect x="250" y="26" width="110" height="80" rx="10" fill="#fff" opacity="0.85" />
      <line x1="260" y1="46" x2="350" y2="46" stroke={t.soft} strokeWidth="1.5" />
      <path d="M260 46 C275 46 280 92 300 94 C318 96 322 50 350 46" stroke={t.ink} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M260 46 C278 46 284 80 302 82 C320 84 326 52 350 46" stroke="#f97316" strokeWidth="2" fill="none" strokeDasharray="4 4" />
      <text x="305" y="40" textAnchor="middle" fontSize="10" fontWeight="700" fill={t.ink}>GLS · LA strain</text>
    </>
  );
}

function HType({ t }: { t: Tone }) {
  return (
    <>
      {/* Tansiyon aleti göstergesi */}
      <circle cx="95" cy="66" r="42" fill="#fff" stroke={t.ink} strokeWidth="3" />
      {Array.from({ length: 11 }, (_, i) => {
        const a = (Math.PI * (210 - i * 24)) / 180;
        return (
          <line key={i} x1={95 + Math.cos(a) * 34} y1={66 - Math.sin(a) * 34} x2={95 + Math.cos(a) * 40} y2={66 - Math.sin(a) * 40}
            stroke={t.ink} strokeWidth={i % 5 === 0 ? 3 : 1.5} />
        );
      })}
      <path d="M95 66 L120 38" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="95" cy="66" r="5" fill={t.ink} />
      <text x="95" y="94" textAnchor="middle" fontSize="10" fontWeight="700" fill={t.ink}>mmHg</text>
      <path d="M137 66 C160 66 160 104 190 104 h20" stroke={t.ink} strokeWidth="3" fill="none" />
      <ellipse cx="222" cy="104" rx="14" ry="10" fill={t.soft} stroke={t.ink} strokeWidth="2.5" />
      <Heart x={235} y={46} s={0.9} t={t} />
      {/* Arter basınç dalgası */}
      <path d="M270 96 l14 0 c4 -40 10 -40 16 -14 c2 -6 6 -6 8 0 l12 14 c4 -40 10 -40 16 -14 c2 -6 6 -6 8 0 l12 14"
        stroke={t.ink} strokeWidth="2.5" fill="none" strokeLinejoin="round" />
    </>
  );
}

function Pacing({ t }: { t: Tone }) {
  return (
    <>
      {/* Pil + lead */}
      <rect x="52" y="22" width="62" height="46" rx="20" fill="#e5e7eb" stroke={t.ink} strokeWidth="2.5" />
      <rect x="62" y="16" width="22" height="10" rx="3" fill="#fff" stroke={t.ink} strokeWidth="2" />
      <path d="M73 16 C 73 0 170 0 182 52" stroke={t.ink} strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="182" cy="56" r="4" fill={t.ink} />
      <Heart x={190} y={62} s={1.15} t={t} />
      {/* Pace spike'lı EKG */}
      <path
        d="M30 112 h40 v-26 v26 l4 0 l6 -10 l8 22 l6 -12 h44 v-26 v26 l4 0 l6 -10 l8 22 l6 -12 h44 v-26 v26 l4 0 l6 -10 l8 22 l6 -12 h40"
        stroke={t.ink} strokeWidth="2.5" fill="none" strokeLinejoin="round" transform="translate(0 0)"
      />
      <rect x="250" y="20" width="110" height="52" rx="10" fill="#fff" opacity="0.85" />
      <text x="305" y="42" textAnchor="middle" fontSize="12" fontWeight="700" fill={t.ink}>LBBAP</text>
      <text x="305" y="60" textAnchor="middle" fontSize="12" fontWeight="700" fill={t.ink} opacity="0.7">HBP</text>
    </>
  );
}

function Afmr({ t }: { t: Tone }) {
  return (
    <>
      {/* TEE prob + eko sektörü */}
      <path d="M200 10 L120 128 A100 100 0 0 0 280 128 Z" fill="#0f172a" opacity="0.9" />
      <path d="M200 10 L135 112 A84 84 0 0 0 265 112 Z" fill="#1e293b" />
      <path d="M150 70 C170 58 230 58 250 70" stroke="#94a3b8" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.7" />
      {/* Mitral yaprakçıklar */}
      <path d="M170 86 L196 76" stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" />
      <path d="M230 86 L204 76" stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" />
      {/* MR jeti */}
      <path d="M200 76 C186 60 182 44 200 30 C218 44 214 60 200 76 Z" fill="#3b82f6" opacity="0.8" />
      <path d="M200 70 C192 58 192 46 200 38 C208 46 208 58 200 70 Z" fill="#facc15" opacity="0.85" />
      <path d="M200 60 C197 54 197 48 200 44 C203 48 203 54 200 60 Z" fill="#ef4444" />
      <rect x="194" y="0" width="12" height="14" rx="4" fill={t.ink} />
      {/* Bull's-eye */}
      <g transform="translate(320 66)">
        {[34, 25, 16, 7].map((r, i) => (
          <circle key={r} r={r} fill={["#fecaca", "#fca5a5", "#f87171", "#ef4444"][i]} stroke="#fff" strokeWidth="1.5" />
        ))}
        <path d="M0 -34 V34 M-34 0 H34 M-24 -24 L24 24 M24 -24 L-24 24" stroke="#fff" strokeWidth="1.2" />
      </g>
      <text x="320" y="122" textAnchor="middle" fontSize="10" fontWeight="700" fill={t.ink}>LV-GLS</text>
      <text x="70" y="70" textAnchor="middle" fontSize="13" fontWeight="800" fill={t.ink}>TEE</text>
      <text x="70" y="88" textAnchor="middle" fontSize="11" fontWeight="600" fill={t.ink} opacity="0.7">vs TTE</text>
    </>
  );
}

function Ablation({ t }: { t: Tone }) {
  return (
    <>
      {/* AF (düzensiz) → şok → sinüs ritmi */}
      <path d="M20 80 l6 -4 l5 7 l4 -9 l6 10 l5 -6 l4 4 l6 -8 l3 30 l4 -48 l4 26 l6 -6 l5 8 l4 -10 l6 6 l5 -4 l4 9 l6 -7 l3 26 l4 -44 l4 22 l6 -4 l5 6 l4 -7 l6 5"
        stroke={t.ink} strokeWidth="2.5" fill="none" strokeLinejoin="round" opacity="0.8" />
      <path d="M200 26 L184 68 H200 L190 108 L222 58 H205 L216 26 Z" fill="#f59e0b" stroke={t.ink} strokeWidth="2" strokeLinejoin="round" />
      <path d="M232 80 h18 c3 -8 7 -8 10 0 h6 l4 -42 l5 56 l4 -14 h12 c4 -12 10 -12 14 0 h16 c3 -8 7 -8 10 0 h6 l4 -42 l5 56 l4 -14 h12"
        stroke="#16a34a" strokeWidth="2.8" fill="none" strokeLinejoin="round" />
      <text x="70" y="126" textAnchor="middle" fontSize="11" fontWeight="700" fill={t.ink}>AF</text>
      <text x="310" y="126" textAnchor="middle" fontSize="11" fontWeight="700" fill="#16a34a">Sinüs ritmi</text>
    </>
  );
}

function Pbmv({ t }: { t: Tone }) {
  return (
    <>
      {/* Balon kateter mitral kapakta */}
      <path d="M30 70 H130" stroke={t.ink} strokeWidth="4" strokeLinecap="round" />
      <path d="M130 70 C140 40 170 40 180 58 C186 66 194 66 200 58 C210 40 240 40 250 70 C240 100 210 100 200 82 C194 74 186 74 180 82 C170 100 140 100 130 70 Z"
        fill="#93c5fd" stroke={t.ink} strokeWidth="2.5" opacity="0.9" />
      <path d="M190 38 V56 M190 84 V102" stroke="#64748b" strokeWidth="6" strokeLinecap="round" />
      <path d="M250 70 H290" stroke={t.ink} strokeWidth="3" strokeLinecap="round" />
      <path d="M300 104 C300 70 330 60 360 40" stroke={t.ink} strokeWidth="3" fill="none" strokeLinecap="round" />
      <text x="330" y="100" textAnchor="middle" fontSize="11" fontWeight="700" fill={t.ink}>RV–PA</text>
    </>
  );
}

const ART: Record<string, (p: { t: Tone }) => React.ReactElement> = {
  "ivig-eko": Ivig,
  "h-type-ht": HType,
  "av-blok-pacing": Pacing,
  "afmr-tee-gls": Afmr,
  "kv-ablasyon-tee-gls": Ablation,
  "pbmv-rv-pa": Pbmv,
};

export function StudyArt({ slug, muted = false }: { slug: string; muted?: boolean }) {
  const Art = ART[slug];
  if (!Art) return null;
  const t = TONES[slug];
  return (
    <div className={muted ? "grayscale" : ""} style={{ background: `linear-gradient(135deg, ${t.from}, ${t.to})` }}>
      <svg viewBox="0 -6 400 152" role="img" aria-hidden="true" className="mx-auto block h-36 w-full" preserveAspectRatio="xMidYMid meet">
        <Art t={t} />
      </svg>
    </div>
  );
}
