// Маленькі старовинні дверцята: арка, філенки, мідна ручка, табличка з написом (за замовчуванням [IT]).
// Коли open=true, стулка зі скрипом відчиняється (звужується), а за нею видно тепле світло.
const OldDoorSvg = ({ uid = "d", label = "[IT]", open = false }) => (
  <svg className={`olddoor__svg${open ? " is-open" : ""}`} viewBox="0 0 60 84" aria-hidden="true">
    <defs>
      <linearGradient id={`${uid}Wood`} x1="0" x2="1"><stop offset="0" stopColor="#b88246" /><stop offset="1" stopColor="#7e5527" /></linearGradient>
      <radialGradient id={`${uid}Glow`}><stop offset="0" stopColor="#ffd877" stopOpacity=".95" /><stop offset="1" stopColor="#ffd877" stopOpacity="0" /></radialGradient>
      <linearGradient id={`${uid}Room`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe9a8" /><stop offset="1" stopColor="#f2b84a" /></linearGradient>
    </defs>
    <ellipse className="olddoor__glow" cx="30" cy="80" rx="28" ry="8" fill={`url(#${uid}Glow)`} />
    <path d="M7 80 V30 A23 23 0 0 1 53 30 V80Z" fill="#46301b" />
    <path d="M10 80 V30 A20 20 0 0 1 50 30 V80Z" fill={`url(#${uid}Room)`} />
    <g className="olddoor__leaf">
      <path d="M10 80 V30 A20 20 0 0 1 50 30 V80Z" fill={`url(#${uid}Wood)`} stroke="#46301b" strokeWidth="1.2" />
      <path d="M16 36 A14 14 0 0 1 44 36 V48 H16Z" fill="#46301b" opacity=".4" />
      <rect x="16" y="54" width="28" height="20" rx="1.5" fill="#46301b" opacity=".4" />
      <path d="M30 14 V48 M30 54 V74" stroke="#46301b" strokeWidth=".8" opacity=".6" />
      <rect x="16" y="26" width="28" height="11" rx="1.5" fill="#e8c860" stroke="#7a5a1a" strokeWidth=".6" />
      <text x="30" y="34" fontSize="7" fontWeight="800" textAnchor="middle" fill="#3a2a10" fontFamily="Courier New, monospace">{label}</text>
      <circle cx="40" cy="56" r="2.2" fill="#e8c860" stroke="#7a5a1a" strokeWidth=".6" />
    </g>
  </svg>
);

export default OldDoorSvg;
