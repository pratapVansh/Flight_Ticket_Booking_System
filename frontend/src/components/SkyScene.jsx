// Decoration only: a plane above the clouds, drawn from the side.

const CLOUD =
  "M30 60a24 24 0 0 1 4-47 36 36 0 0 1 66-6 28 28 0 0 1 44 14 21 21 0 0 1 2 39z";

const CLOUDS = [
  { x: 610, y: 52, size: 0.7, opacity: 0.4 },
  { x: 700, y: 210, size: 1.2, opacity: 0.55 },
  { x: 1250, y: 50, size: 0.8, opacity: 0.6 },
  { x: 1180, y: 236, size: 1.5, opacity: 0.8 },
  { x: -40, y: 268, size: 1.9, opacity: 0.75 },
  { x: 330, y: 310, size: 1.6, opacity: 0.7 },
  { x: 880, y: 306, size: 1.8, opacity: 0.85 },
];

export default function SkyScene() {
  return (
    <svg
      className="sky"
      viewBox="0 0 1440 420"
      preserveAspectRatio="xMaxYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="sun">
          <stop offset="0" stopColor="#fff6dc" stopOpacity="0.95" />
          <stop offset="0.25" stopColor="#ffe3b0" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="trail">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.8" />
        </linearGradient>
        <linearGradient id="hull" x2="0" y2="1">
          <stop offset="0.35" stopColor="#fff" />
          <stop offset="1" stopColor="#b9cfe8" />
        </linearGradient>
      </defs>
      <circle cx="1290" cy="120" r="240" fill="url(#sun)" />
      {CLOUDS.map(({ x, y, size, opacity }) => (
        <path
          key={x}
          d={CLOUD}
          fill="#fff"
          opacity={opacity}
          transform={`translate(${x} ${y}) scale(${size})`}
        />
      ))}
      <g className="sky-plane">
        <g transform="translate(800 66) rotate(-7 290 100) scale(0.86)">
          <path d="M-420 112H60V118H-420z" fill="url(#trail)" />
          {/* Far wing and far tailplane */}
          <path d="M322 92 262 34h22l92 58z" fill="#9db9d8" />
          {/* Tail fin */}
          <path d="M44 92 14 22q-2-6 5-6h34q6 0 10 5l58 66z" fill="#1450d2" />
          <path d="M27 52h45l14 16H34z" fill="#ff8a1f" />
          {/* Hull */}
          <path
            d="M30 92q-2-8 8-8l90-2h342q62 0 94 22 14 10 0 18-26 12-94 12H196q-80-2-156-32-8-4-10-10z"
            fill="url(#hull)"
          />
          <path d="M522 92q18 3 32 12l-34 1q-6-6 2-13z" fill="#17335c" />
          {Array.from({ length: 21 }, (_, i) => (
            <rect key={i} x={158 + i * 16} y="96" width="7" height="10" rx="3" fill="#5d7fa8" />
          ))}
          {/* Near tailplane, engine, and near wing */}
          <path d="M58 98 10 120q-4 4 2 4h26l66-20z" fill="#8facd0" />
          <rect x="292" y="134" width="66" height="25" rx="12" fill="#1450d2" />
          <rect x="346" y="135" width="12" height="23" rx="6" fill="#17335c" />
          <path d="M286 114 172 196q-5 6 3 6h26l176-76q10-10-8-12z" fill="#c9daee" />
          <path d="M172 196q-5 6 3 6h26l20-9-36-7z" fill="#ff8a1f" />
        </g>
      </g>
    </svg>
  );
}
