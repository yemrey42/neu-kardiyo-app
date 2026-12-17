const paths = {
  bolt: (
    <>
      <path d="M14.4 2 4.5 13.5h6.2L9.3 22l10.2-12h-6.3L14.4 2Z" fill="currentColor" />
    </>
  ),
  play: (
    <>
      <path
        d="M6.5 4.5a1.5 1.5 0 0 1 2.2-1.3L20 10.7a1.5 1.5 0 0 1 0 2.6L8.7 20.8a1.5 1.5 0 0 1-2.2-1.3Z"
        stroke="none"
        fill="currentColor"
      />
    </>
  ),
  pulse: (
    <>
      <path d="M2 12h5l3-9 4 18 3-9h5" />
    </>
  ),
  timer: (
    <>
      <circle cx="12" cy="14" r="8" />
      <path d="m12 14 3.5-4M10 2h4M12 6V3m6 4 1.6-1.5" />
    </>
  ),
  book: (
    <>
      <path d="M12 6c-2-2-6-3-10-2v14c4-1 8 0 10 2 2-2 6-3 10-2V4c-4-1-8 0-10 2Zm0 0v14" />
    </>
  ),
  right: (
    <>
      <path d="m9 5 7 7-7 7" />
    </>
  ),
  down: (
    <>
      <path d="m5 9 7 7 7-7" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="7.5" r="4" />
      <path d="M4.5 21v-1a6 6 0 0 1 6-6h3a6 6 0 0 1 6 6v1" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 6v6l4 2" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3 10 5-10 5L2 8l10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5" />
    </>
  ),
  correct: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12 2.5 2.5L16 9" />
    </>
  ),
  trophy: (
    <>
      <path d="M6 3h12v5c0 5-2.4 8-6 8S6 13 6 8V3ZM6 5H2v2c0 3 2.3 5 5 5m11-7h4v2c0 3-2.3 5-5 5m-5 4v4m-4 1h8" />
    </>
  ),
  heart: (
    <>
      <path d="M12 21S2 15 2 8.6C2 3 8 1 12 6c4-5 10-3 10 2.6C22 15 12 21 12 21Z" />
      <path d="M5 12h4l1.6-3 2.8 6 1.6-3h4" />
    </>
  ),
  heartbreak: (
    <>
      <path d="M8 3.6C4 2.7 1 6.1 2.4 10.7 3.8 15 12 20.6 12 20.6S20.2 15 21.6 10.7C23 6.1 20 2.7 16 3.6L11 9l3 3-3 3" />
    </>
  ),
  sliders: (
    <>
      <path d="M3 7h4m4 0h10M3 17h10m4 0h4" />
      <circle cx="9" cy="7" r="2.3" />
      <circle cx="15" cy="17" r="2.3" />
    </>
  ),
  muted: (
    <>
      <path d="m3 9 4 0 5-5v16l-5-5H3V9Zm13 1 5 5m0-5-5 5" />
    </>
  ),
  sound: (
    <>
      <path d="m3 9 4 0 5-5v16l-5-5H3V9Zm13-1c2 2 2 6 0 8m3-11c4 4 4 10 0 14" />
    </>
  ),
  flame: (
    <>
      <path
        d="M12.5 2c.8 6.5-7 7-7 13.2a6.7 6.7 0 0 0 13.4 0c0-2.8-1-5.2-2.4-7.1-.3 1.8-.8 2.4-1.7 3.3 1.2-3.5.7-6.9-2.3-9.4ZM12 21.5c-3.5-1-3.5-4.7-.2-8 .2 2.3 5 5 .2 8Z"
        strokeWidth="1.7"
      />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 7.6v.2" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.4 9a2.65 2.65 0 1 1 4.2 2.1c-1.1.7-1.6 1-1.6 2.3m0 3v.1" />
    </>
  ),
  close: (
    <>
      <path d="m6 6 12 12M18 6 6 18" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20v-6m5.3 6V8m5.4 12V4M20 20V10" strokeWidth="2.3" />
    </>
  ),
  flag: (
    <>
      <path d="M5 21V4c5-4 9 4 15 0v11c-6 4-10-4-15 0" />
    </>
  ),
  check: (
    <>
      <path d="m5 12 4 4 10-10" />
    </>
  ),
  reset: (
    <>
      <path d="M3 4v6h6M3 10a9 9 0 1 1 2 8" />
    </>
  ),
  key: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="3" />
      <path d="M6 9h.2m3.8 0h.2m3.8 0h.2m3.8 0h.2M6 12h.2m3.8 0h.2m3.8 0h.2m3.8 0h.2M8 15h8" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
};

export type SymbolName = keyof typeof paths;
export function Icon({ name, size = 20 }: { name: SymbolName; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      stroke="currentColor"
      fill="none"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}
export function Mark() {
  return (
    <svg width="42" height="40" viewBox="0 0 46 42" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="mark" x1="10%" y1="0%" x2="95%" y2="90%">
          <stop stopColor="#ff7468" />
          <stop offset=".5" stopColor="#ff376e" />
          <stop offset="1" stopColor="#bc5df5" />
        </linearGradient>
      </defs>
      <path
        fill="url(#mark)"
        d="M23 39C19 35 2 23 2 13.7 2 2.4 15-1 23 8.5 31-1 44 2.4 44 13.7c0 9.3-17 21.3-21 25.3Z"
      />
      <path
        d="M3.5 19H14l3.2-6.4 5.1 14 4.3-17.2 3.7 9.6h11.5"
        stroke="white"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
export function Dial({ n, label, en }: { n: number; label: string; en: boolean }) {
  return (
    <div className="dial">
      <svg viewBox="0 0 164 164" aria-hidden="true">
        <defs>
          <linearGradient id="arc" x1="0" y1=".82" x2="1" y2=".14">
            <stop stopColor="#4cc5ff" />
            <stop offset=".35" stopColor="#6e8aff" />
            <stop offset=".7" stopColor="#ad75ff" />
            <stop offset="1" stopColor="#ef7fe5" />
          </linearGradient>
        </defs>
        <circle
          cx="82"
          cy="82"
          r="78"
          stroke="#7380bb"
          opacity=".65"
          strokeWidth="4.5"
          pathLength="120"
          strokeDasharray=".32 1.68"
          fill="none"
        />
        <circle cx="82" cy="82" r="65" stroke="#272d4c" strokeWidth="10" fill="none" />
        <circle
          className="gauge"
          cx="82"
          cy="82"
          r="65"
          transform="rotate(-90 82 82)"
          pathLength="400"
          stroke="url(#arc)"
          strokeWidth="10"
          strokeDasharray={[4 * n, 400].join(" ")}
          strokeLinecap="round"
          fill="none"
          style={{ filter: "drop-shadow(0 0 7px #9364ff52)", opacity: n ? 1 : 0 }}
        />
      </svg>
      <div>
        <b>{en ? n + "%" : "%" + n}</b>
        <span>{label}</span>
      </div>
    </div>
  );
}
// Fixed seed so server and browser render exactly the same sky.
function sky() {
  let seed = 1301;
  const r = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  return Array.from({ length: 88 }, (_, i) => {
    const size = (r() * 1.8 + 0.7).toFixed(1) + "px";
    return (
      <i
        key={i}
        style={{
          left: r() * 113 - 12 + "%",
          top: r() * 89 + 4 + "%",
          width: size,
          height: size,
          animationDelay: -(r() * 6) + "s",
        }}
      />
    );
  });
}
const stars = sky();
export function Heart() {
  return (
    <div className="visual" aria-hidden="true">
      <div className="aura" />
      <div className="stars">{stars}</div>
      <svg className="ecg" aria-hidden="true" viewBox="0 0 1100 140" preserveAspectRatio="none">
        <defs>
          <linearGradient id="trace">
            <stop stopColor="#c5539d" />
            <stop offset=".29" stopColor="#fc4079" />
            <stop offset=".65" stopColor="#8f78ff" />
            <stop offset=".94" stopColor="#448aff" />
          </linearGradient>
          <path
            id="beat"
            d="M0 72H119q7 0 12-7t12 0q5 7 12 7h32l7 7 8-46 10 73 10-40 8 6h19q7 0 12-10t16 0q6 10 11 10h93M695 72h51q4 0 8-6t10 0q5 6 10 6h22l7 9 9-62 12 99 11-54 8 8h21q5 0 13-12t16 0q7 12 12 12h230"
            fill="none"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </defs>
        <use href="#beat" stroke="url(#trace)" opacity=".58" />
        <use
          href="#beat"
          className="pulsepath"
          stroke="url(#trace)"
          style={{ filter: "drop-shadow(0 0 4px #ce8fff)" }}
        />
      </svg>
      <div className="organ" />
    </div>
  );
}
