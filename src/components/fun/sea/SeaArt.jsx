/* eslint-disable react/prop-types */
// Намальовані деталі корпусу: світлове табло, циферблати, зірка на дверцятах.
const LAMPS = Array.from({ length: 10 }, (_, n) => n);

// Табло над перископом. shot — скільки торпед уже випущено, hit — горить червона лампа влучання.
export const Marquee = ({ title, shotLabel, shot, hit }) => (
  <svg className={`sea__marquee${hit ? " is-hit" : ""}`} viewBox="0 0 600 138" aria-hidden="true">
    <defs>
      <linearGradient id="seaSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5e0f14" /><stop offset="0.36" stopColor="#8d1a18" /><stop offset="0.4" stopColor="#d9601c" /><stop offset="0.66" stopColor="#ee8a1f" /><stop offset="0.7" stopColor="#f7c531" /><stop offset="1" stopColor="#ffdf5c" />
      </linearGradient>
      <radialGradient id="seaLampHit"><stop offset="0" stopColor="#fff" /><stop offset="0.3" stopColor="#ff5a4a" /><stop offset="1" stopColor="#ff1a10" stopOpacity="0" /></radialGradient>
      <radialGradient id="seaBack" cx="0.5" cy="0.4" r="0.75"><stop offset="0" stopColor="#fff7cf" stopOpacity="0.3" /><stop offset="0.6" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.42" /></radialGradient>
    </defs>
    <rect width="600" height="138" fill="url(#seaSky)" />
    {/* рвані краї хмар між смугами неба */}
    <path d="M0 50h70l8-5h60l10 6h92l12-7h74l6 6h110l14-6h60l8 5h76v8h-90l-10 5h-96l-12-5H300l-10 6h-70l-10-6h-96l-12 5H0z" fill="#8d1a18" />
    <path d="M0 88h54l10 5h80l8-5h120l10 5h90l12-6h98l8 6h110v7H0z" fill="#ee8a1f" />
    {/* корабель, у який влучили */}
    <path d="M44 100l10 14h84l16-20-22 5-6-10H98l-4-10h-9l-2 14z" fill="#17120f" /><path d="M66 98V66M60 74h13" stroke="#17120f" strokeWidth="2.4" />
    <path d="M100 116L74 78l14 12-8-34 16 26 2-42 11 36 15-34-4 40 17-20-13 28 16-6-26 32z" fill="#f4fbff" stroke="#3f9fdc" strokeWidth="3" strokeLinejoin="round" />
    <path d="M106 114c-13-14-2-20-3-38 9 10 7 15 10 21 2-3 3-6 2-9 9 12 4 20-3 26z" fill="#f08a1c" stroke="#ffd94a" strokeWidth="2.5" />
    {/* водяні стовпи */}
    <path d="M196 118c2-26 4-48 11-66 5 2 9 1 11 8 5 20 3 38 9 58z" fill="#f6fcff" stroke="#8cc9ea" strokeWidth="2" /><path d="M170 120c1-15 3-24 8-34 6 6 7 20 10 34z" fill="#f6fcff" stroke="#8cc9ea" strokeWidth="2" />
    {/* підводний човен */}
    <g transform="translate(-14 1)"><path d="M250 116c30-14 60-18 100-20l4-17h22l3 15c70 0 130 4 178 13-60 12-190 20-307 9z" fill="#14130f" stroke="#e8b92c" strokeWidth="2.6" strokeLinejoin="round" />
    <path d="M362 79V68h7M296 104l-22-8M388 94l150 10" stroke="#e8b92c" strokeWidth="2.2" fill="none" /></g>
    {/* хвилі з пінними гребенями */}
    <path d="M-10 118c17 0 23 -12 35 -12c-7 4 6 12 21 12c20 0 29 -14 42 -14c-8 5 7 14 26 14c15 0 21 -17 31 -17c-6 6 5 17 19 17c19 0 26 -9 38 -9c-7 3 6 9 24 9c22 0 31 -12 46 -12c-9 4 7 12 28 12c17 0 23 -14 35 -14c-7 5 6 14 21 14c20 0 29 -17 42 -17c-8 6 7 17 26 17c15 0 21 -9 31 -9c-6 3 5 9 19 9c19 0 26 -12 38 -12c-7 4 6 12 24 12c22 0 31 -14 46 -14c-9 5 7 14 28 14c17 0 23 -17 35 -17c-7 6 6 17 21 17V140H-10z" fill="#2f8fd0" stroke="#f4fbff" strokeWidth="3" strokeLinejoin="round" />
    <path d="M-10 130c28 0 39 -16 57 -16c-11 5 9 16 35 16c20 0 28 -8 42 -8c-8 3 7 8 26 8c25 0 35 -11 52 -11c-10 4 8 11 32 11c30 0 42 -13 62 -13c-12 5 10 13 38 13c23 0 32 -16 47 -16c-9 5 8 16 29 16c28 0 39 -8 57 -8c-11 3 9 8 35 8c20 0 28 -11 42 -11c-8 4 7 11 26 11c25 0 35 -13 52 -13c-10 5 8 13 32 13V140H-10z" fill="#1d6b3c" stroke="#f4fbff" strokeWidth="2.6" strokeLinejoin="round" />
    {/* напис пензлем: кожна літера трохи по-своєму */}
    <text x="590" y="39" textAnchor="end" className="sea__brush" rotate="-4 3 -2 4 -3 2 -4 0 4 -3 2 -2">{title}</text>
    {/* лампи пусків */}
    <text x="298" y="66.5" textAnchor="end" className="sea__small">{shotLabel}</text>
    {LAMPS.map((n) => (
      <g key={n} className={`sea__lampno${n < shot ? " is-on" : ""}`}>
        <circle cx={314 + n * 20} cy="62" r="8.4" /><text x={314 + n * 20} y="66" textAnchor="middle">{n + 1}</text>
      </g>
    ))}
    {/* роза вітрів із тризубом Нептуна */}
    <g transform="translate(556 68)"><path d="M0-22L4-6 22 0 4 6 0 22-4 6-22 0-4-6z" fill="#ffe27a" /><circle r="8.5" fill="#fff6d5" stroke="#d9601c" strokeWidth="1.5" /><path d="M0 6V-5M-4-4v3q0 3 4 3t4-3v-3" stroke="#a3401a" strokeWidth="1.7" fill="none" /></g>
    <circle cx="62" cy="34" r="8" className="sea__hitlamp" /><circle cx="62" cy="34" r="30" fill="url(#seaLampHit)" className="sea__hitglow" />
    <rect width="600" height="138" fill="url(#seaBack)" />
    <path d="M0 0h250L150 138H0z" fill="#fff" opacity="0.05" />
  </svg>
);

const TICKS = Array.from({ length: 11 }, (_, n) => -120 + n * 24);

// Стрілку повертає рушій через ref, без перемальовування React.
export const Gauge = ({ needle, color, className = "" }) => (
  <svg className={`sea__gauge ${className}`} viewBox="-32 -32 64 64" aria-hidden="true">
    <circle r="31" fill="#22282b" /><circle r="29.5" fill="none" stroke="#c9d0d2" strokeWidth="2.6" /><circle r="26.5" fill={color} />
    <circle r="26.5" fill="none" stroke="rgba(0,0,0,0.45)" strokeWidth="2.5" />
    {TICKS.map((a, n) => <path key={a} d={`M0-23V${n % 5 ? -19.5 : -16.5}`} transform={`rotate(${a})`} stroke="#0d1b14" strokeWidth={n % 5 ? 1.2 : 2} />)}
    <g ref={needle} transform="rotate(-120)"><path d="M-1.6 6L0-19 1.6 6z" fill="#101010" /></g>
    <circle r="3.6" fill="#1a1a1a" /><circle r="1.4" cx="-0.8" cy="-0.8" fill="#777" />
    <path d="M-20-14A25 25 0 0 1 14-20Q-4-16-20-14z" fill="#fff" opacity="0.35" />
  </svg>
);

// шкала курсу: показує, куди повернуто перископ
export const Bearing = ({ marker }) => (
  <svg className="sea__bearing" viewBox="0 0 160 38" aria-hidden="true">
    <path d="M12 1h136l11 11v14l-11 11H12L1 26V12z" fill="#1b2023" stroke="#c3cacc" strokeWidth="2" /><path d="M16 6h128l9 8v10l-9 8H16l-9-8V14z" fill="#1fae62" />
    {Array.from({ length: 21 }, (_, n) => <path key={n} d={`M${20 + n * 6} 10v${n % 5 ? 5 : 9}`} stroke="#07331c" strokeWidth={n % 5 ? 1 : 1.8} />)}
    <g ref={marker} transform="translate(80 0)"><path d="M0 14l5 14H-5z" fill="#d3281c" stroke="#5a0c06" strokeWidth="0.8" /></g>
    <path d="M18 8h124l6 5H12z" fill="#fff" opacity="0.22" />
  </svg>
);

export const Star = () => (
  <svg className="sea__compass" viewBox="-60 -60 120 120" aria-hidden="true">
    <g fill="none" stroke="#c98a2b" strokeWidth="2.4">{[45, 135, 225, 315].map((a) => <path key={a} d="M-9-22L0-44 9-22" transform={`rotate(${a})`} />)}</g>
    {[0, 90, 180, 270].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M0-59L10-18H0z" fill="#a3611a" /><path d="M0-59L-10-18H0z" fill="#d38c34" /><path d="M0-32L9-17H-9z" fill="#f3f6fa" /></g>)}
    <circle r="21" fill="#f3f6fa" stroke="#0c4f9c" strokeWidth="3" />
    <path d="M0 15V-13M-2-11L0-16l2 5zM-9-8v5q0 7 9 7t9-7v-5M-11-6l2-6 2 6zM7-6l2-6 2 6z" fill="none" stroke="#a3611a" strokeWidth="3" strokeLinejoin="round" />
  </svg>
);
