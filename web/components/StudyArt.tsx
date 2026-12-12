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
  "soru-bankasi": { from: "#faf5ff", to: "#ede9fe", ink: "#6d28d9", soft: "#c4b5fd" },
  doppler: { from: "#f0f9ff", to: "#e0f2fe", ink: "#0369a1", soft: "#7dd3fc" },
  vakalar: { from: "#fff1f2", to: "#ffe4e6", ink: "#b91c1c", soft: "#fda4af" },
  kongre: { from: "#fffbeb", to: "#fef3c7", ink: "#b45309", soft: "#fcd34d" },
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

function Ablation({ t, en }: { t: Tone; en?: boolean }) {
  return (
    <>
      {/* AF (düzensiz) → şok → sinüs ritmi */}
      <path d="M20 80 l6 -4 l5 7 l4 -9 l6 10 l5 -6 l4 4 l6 -8 l3 30 l4 -48 l4 26 l6 -6 l5 8 l4 -10 l6 6 l5 -4 l4 9 l6 -7 l3 26 l4 -44 l4 22 l6 -4 l5 6 l4 -7 l6 5"
        stroke={t.ink} strokeWidth="2.5" fill="none" strokeLinejoin="round" opacity="0.8" />
      <path d="M200 26 L184 68 H200 L190 108 L222 58 H205 L216 26 Z" fill="#f59e0b" stroke={t.ink} strokeWidth="2" strokeLinejoin="round" />
      <path d="M232 80 h18 c3 -8 7 -8 10 0 h6 l4 -42 l5 56 l4 -14 h12 c4 -12 10 -12 14 0 h16 c3 -8 7 -8 10 0 h6 l4 -42 l5 56 l4 -14 h12"
        stroke="#16a34a" strokeWidth="2.8" fill="none" strokeLinejoin="round" />
      <text x="70" y="126" textAnchor="middle" fontSize="11" fontWeight="700" fill={t.ink}>AF</text>
      <text x="310" y="126" textAnchor="middle" fontSize="11" fontWeight="700" fill="#16a34a">{en ? "Sinus rhythm" : "Sinüs ritmi"}</text>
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


function QBank({ t }: { t: Tone }) {
  const opts = ["A", "B", "C", "D"];
  return (
    <>
      <rect x="70" y="8" width="170" height="128" rx="12" fill="#fff" stroke={t.soft} strokeWidth="2" />
      <rect x="86" y="22" width="120" height="8" rx="4" fill={t.ink} opacity="0.75" />
      <rect x="86" y="36" width="90" height="8" rx="4" fill={t.ink} opacity="0.35" />
      {opts.map((o, i) => {
        const y = 54 + i * 20;
        const ok = i === 2;
        return (
          <g key={o}>
            <rect x="86" y={y} width="138" height="15" rx="7.5" fill={ok ? "#dcfce7" : "#f5f3ff"} stroke={ok ? "#16a34a" : t.soft} strokeWidth="1.5" />
            <text x="96" y={y + 11} fontSize="10" fontWeight="700" fill={ok ? "#16a34a" : t.ink}>{o}</text>
            <rect x="110" y={y + 5} width={60 + ((i * 23) % 40)} height="5" rx="2.5" fill={ok ? "#16a34a" : t.ink} opacity={ok ? 0.6 : 0.25} />
            {ok && <path d={`M206 ${y + 8} l4 4 l8 -8`} stroke="#16a34a" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
          </g>
        );
      })}
      {/* Kronometre */}
      <g transform="translate(300 58)">
        <rect x="-6" y="-44" width="12" height="8" rx="2" fill={t.ink} />
        <circle r="34" fill="#fff" stroke={t.ink} strokeWidth="3" />
        <path d="M0 0 L0 -34 A34 34 0 0 1 29.4 17 Z" fill={t.soft} opacity="0.7" />
        <path d="M0 0 L16 -18" stroke={t.ink} strokeWidth="3" strokeLinecap="round" />
        <circle r="4" fill={t.ink} />
      </g>
      <text x="300" y="112" textAnchor="middle" fontSize="12" fontWeight="800" fill={t.ink}>30 sn</text>
      <text x="300" y="130" textAnchor="middle" fontSize="13">🔥🔥🔥</text>
    </>
  );
}

function Doppler({ t }: { t: Tone }) {
  return (
    <>
      <rect x="40" y="10" width="320" height="124" rx="12" fill="#0b1220" />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1="56" y1={30 + i * 22} x2="344" y2={30 + i * 22} stroke="#334155" strokeWidth="1" strokeDasharray="2 4" />
      ))}
      <line x1="56" y1="40" x2="344" y2="40" stroke="#94a3b8" strokeWidth="1.5" />
      {/* Spektral Doppler zarfları (E ve A dalgaları) */}
      {[0, 1, 2].map((k) => {
        const x = 64 + k * 96;
        return (
          <g key={k}>
            <path d={`M${x} 40 C${x + 6} 40 ${x + 10} 116 ${x + 20} 116 C${x + 30} 116 ${x + 30} 40 ${x + 40} 40 C${x + 46} 40 ${x + 52} 92 ${x + 60} 92 C${x + 68} 92 ${x + 70} 40 ${x + 76} 40 Z`}
              fill={t.soft} opacity="0.55" />
            <path d={`M${x} 40 C${x + 6} 40 ${x + 10} 116 ${x + 20} 116 C${x + 30} 116 ${x + 30} 40 ${x + 40} 40 C${x + 46} 40 ${x + 52} 92 ${x + 60} 92 C${x + 68} 92 ${x + 70} 40 ${x + 76} 40`}
              stroke="#e0f2fe" strokeWidth="2" fill="none" />
          </g>
        );
      })}
      <path d="M56 28 h20 l4 -10 l5 18 l4 -8 h50 l4 -10 l5 18 l4 -8 h50 l4 -10 l5 18 l4 -8 h50 l4 -10 l5 18 l4 -8 h60" stroke="#4ade80" strokeWidth="1.5" fill="none" />
      <text x="84" y="128" fontSize="10" fontWeight="700" fill="#e0f2fe">E</text>
      <text x="122" y="104" fontSize="10" fontWeight="700" fill="#e0f2fe">A</text>
      <text x="340" y="128" textAnchor="end" fontSize="9" fill="#94a3b8">cm/sn</text>
    </>
  );
}

function Cases({ t }: { t: Tone }) {
  return (
    <>
      {/* Fotoğraf yığını */}
      <rect x="54" y="30" width="96" height="78" rx="8" fill="#fff" stroke={t.soft} strokeWidth="2" transform="rotate(-8 102 69)" />
      <rect x="62" y="24" width="96" height="78" rx="8" fill="#fff" stroke={t.ink} strokeWidth="2" />
      <rect x="70" y="32" width="80" height="54" rx="4" fill="#1e293b" />
      <path d="M110 36 L80 82 A40 40 0 0 0 140 82 Z" fill="#475569" />
      <ellipse cx="110" cy="66" rx="10" ry="7" fill="#0f172a" />
      {/* Eko video monitörü */}
      <rect x="180" y="16" width="150" height="100" rx="10" fill="#0f172a" stroke={t.ink} strokeWidth="2.5" />
      <path d="M255 22 L200 104 A72 72 0 0 0 310 104 Z" fill="#334155" />
      <ellipse cx="240" cy="74" rx="16" ry="12" fill="#0b1220" />
      <ellipse cx="272" cy="78" rx="12" ry="10" fill="#0b1220" />
      <circle cx="255" cy="66" r="18" fill="#fff" opacity="0.9" />
      <path d="M249 56 L265 66 L249 76 Z" fill={t.ink} />
      <rect x="240" y="116" width="30" height="10" fill={t.ink} />
      <rect x="226" y="126" width="58" height="6" rx="3" fill={t.ink} />
      {/* Soru balonu */}
      <circle cx="350" cy="30" r="18" fill={t.ink} />
      <text x="350" y="37" textAnchor="middle" fontSize="20" fontWeight="800" fill="#fff">?</text>
    </>
  );
}

function Congress({ t }: { t: Tone }) {
  return (
    <>
      {/* Sahne ekranı */}
      <rect x="110" y="8" width="180" height="96" rx="8" fill="#fff" stroke={t.ink} strokeWidth="2.5" />
      <rect x="124" y="20" width="90" height="8" rx="4" fill={t.ink} opacity="0.7" />
      {[30, 52, 40, 66].map((h, i) => (
        <rect key={i} x={132 + i * 26} y={92 - h} width="16" height={h} rx="3" fill={i === 3 ? "#ef4444" : t.soft} />
      ))}
      <path d="M232 70 C246 50 262 54 276 34" stroke={t.ink} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {/* Kürsü */}
      <path d="M40 92 h56 l-6 44 h-44 Z" fill={t.ink} />
      <rect x="36" y="86" width="64" height="8" rx="3" fill={t.ink} opacity="0.8" />
      <circle cx="68" cy="62" r="10" fill={t.soft} />
      <path d="M52 86 C52 74 84 74 84 86" fill={t.soft} />
      {/* Fotoğraf makinesi */}
      <g transform="translate(330 96)">
        <rect x="-34" y="-22" width="68" height="44" rx="8" fill="#fff" stroke={t.ink} strokeWidth="2.5" />
        <rect x="-14" y="-30" width="22" height="10" rx="3" fill={t.ink} />
        <circle r="13" fill={t.soft} stroke={t.ink} strokeWidth="2.5" />
        <circle r="5" fill={t.ink} />
        <path d="M30 -40 l4 8 l8 4 l-8 4 l-4 8 l-4 -8 l-8 -4 l8 -4 Z" fill="#f59e0b" />
      </g>
      {/* Dinleyiciler */}
      {[150, 180, 210, 240, 270].map((x) => (
        <g key={x}>
          <circle cx={x} cy="120" r="7" fill={t.ink} opacity="0.55" />
          <path d={`M${x - 11} 140 C${x - 11} 128 ${x + 11} 128 ${x + 11} 140`} fill={t.ink} opacity="0.55" />
        </g>
      ))}
    </>
  );
}

const ART: Record<string, (p: { t: Tone; en?: boolean }) => React.ReactElement> = {
  "ivig-eko": Ivig,
  "h-type-ht": HType,
  "av-blok-pacing": Pacing,
  "afmr-tee-gls": Afmr,
  "kv-ablasyon-tee-gls": Ablation,
  "pbmv-rv-pa": Pbmv,
  "soru-bankasi": QBank,
  doppler: Doppler,
  vakalar: Cases,
  kongre: Congress,
};

export function StudyArt({ slug, muted = false, height = "h-36", en = false }: { slug: string; muted?: boolean; height?: string; en?: boolean }) {
  const Art = ART[slug];
  if (!Art) return null;
  const t = TONES[slug];
  return (
    <div className={muted ? "grayscale" : ""} style={{ background: `linear-gradient(135deg, ${t.from}, ${t.to})` }}>
      <svg viewBox="0 -6 400 152" role="img" aria-hidden="true" className={`mx-auto block w-full ${height}`} preserveAspectRatio="xMidYMid meet">
        <Art t={t} en={en} />
      </svg>
    </div>
  );
}
