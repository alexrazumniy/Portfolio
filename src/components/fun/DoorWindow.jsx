// Віконце в кабінеті, яке видно за прочиненими дверима: за ним — краєвид, що пасує до послуги.
// Нерухоме й однакового розміру; світло на нього «лягає» разом із відчиненням дверей (стилі — services.scss).
const Tree = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-2.4 0 L-1.6 -20 H1.6 L2.4 0 Z" fill="#7a5532" />
    <path d="M0 -14 L8 -22 M0 -11 L-7 -19" stroke="#7a5532" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="-9" cy="-26" r="10" fill="var(--leaf-2)" />
    <circle cx="9" cy="-27" r="10.5" fill="var(--leaf-2)" />
    <circle cx="0" cy="-37" r="13" fill="var(--leaf-1)" />
    <circle cx="-1" cy="-26" r="11" fill="var(--leaf-1)" />
    <circle cx="-5" cy="-41" r="4.5" fill="#fff" opacity="0.16" />
  </g>
);

const scenes = {
  // викиди: підприємство з чистою трубою серед зелені
  1: (
    <>
      <path d="M62 88 V60 l11 7 V60 l11 7 V60 l11 7 V88 Z" fill="#c98d6b" />
      <path d="M66 88 L67.5 38 H73.5 L75 88 Z" fill="#e9e1d2" />
      <path d="M67.3 44 H73.7 L73.9 50 H67.1 Z M66.9 57 H74.1 L74.3 63 H66.7 Z" fill="#c4573f" />
      <path d="M78 74 h4 v5 h-4 Z M86 74 h4 v5 h-4 Z" fill="#fbe7a8" />
      <Tree x={36} y={92} s={0.8} />
      <Tree x={101} y={94} s={0.5} />
    </>
  ),
  // оцінка впливу на довкілля: дерево на пагорбі
  2: (
    <>
      <Tree x={34} y={86} s={0.5} />
      <Tree x={86} y={97} s={1.15} />
    </>
  ),
  // відходи: три баки для сортування під деревцем
  3: (
    <>
      <Tree x={30} y={90} s={0.85} />
      {[["#4b9a52", 65], ["#3f7fc0", 80], ["#e0b23a", 95]].map(([c, x]) => (
        <g key={x} transform={`translate(${x} 78)`}>
          <path d="M0 0 H14 L12.6 20 H1.4 Z" fill={c} />
          <rect x="-1" y="-3.4" width="16" height="4.2" rx="1.6" fill={c} />
          <rect x="-1" y="-3.4" width="16" height="4.2" rx="1.6" fill="#000" opacity="0.18" />
          <path d="M7 6 L10 11.4 H4 Z" fill="none" stroke="#fff" strokeWidth="1.3" strokeLinejoin="round" />
        </g>
      ))}
    </>
  ),
  // моніторинг: станція спостереження з флюгером
  4: (
    <>
      <Tree x={30} y={92} s={0.8} />
      <g transform="translate(11 6)">
        <path d="M74 95 V40 M74 40 L88 95 M74 40 L62 95" stroke="#8b949a" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M68 66 H80.5 M65 81 H84.5" stroke="#8b949a" strokeWidth="1.5" />
      <path d="M62 38 H86 M86 38 l-5 -3.4 v6.8 Z" stroke="#c4573f" strokeWidth="1.8" fill="#c4573f" />
      <rect x="69" y="50" width="11" height="12" rx="1.6" fill="#f4f6f4" stroke="#8b949a" />
      <path d="M71 57 l2 -3 l2 2 l2.6 -3.4" stroke="#4b9a52" strokeWidth="1.2" fill="none" />
      </g>
    </>
  ),
  // вебінструменти: краєвид із позначкою, як на карті
  5: (
    <>
      <path transform="translate(26 6)" d="M60 104 C52 92 74 86 60 76" stroke="#f3e3b4" strokeWidth="4" fill="none" strokeLinecap="round" />
      <Tree x={30} y={92} s={0.75} />
      <path d="M86 82 C76 68 72 62 72 55 a14 14 0 0 1 28 0 C100 62 96 68 86 82 Z" fill="#d2503f" />
      <circle cx="86" cy="55" r="5.4" fill="#fff" />
    </>
  ),
};

const DoorWindow = ({ no }) => (
  <svg className="door__window" viewBox="0 0 120 134" aria-hidden="true">
    <defs>
      <linearGradient id={`dw-sky-${no}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="var(--sky-1)" />
        <stop offset="1" stopColor="var(--sky-2)" />
      </linearGradient>
      <clipPath id={`dw-clip-${no}`}><rect x="9" y="9" width="102" height="102" /></clipPath>
    </defs>
    <rect x="1" y="1" width="118" height="118" rx="3" fill="var(--win-frame)" stroke="var(--win-edge)" />
    <g clipPath={`url(#dw-clip-${no})`}>
      <rect x="9" y="9" width="102" height="102" fill={`url(#dw-sky-${no})`} />
      <path d="M22 30 q3 -7 10 -5 q5 -7 12 -1 q8 -1 8 6 Z M80 24 q3 -5 8 -3 q5 -4 9 1 q5 0 5 4 Z" fill="var(--cloud)" />
      <path d="M0 84 Q30 66 62 80 T124 74 V120 H0 Z" fill="var(--hill-2)" />
      <path d="M0 94 Q40 82 74 91 T124 90 V120 H0 Z" fill="var(--hill-1)" />
      {scenes[no]}
    </g>
    {/* рама: хрестовина й підвіконня */}
    <path d="M60 9 V111 M9 34 H111" stroke="var(--win-edge)" strokeWidth="5" />
    <path d="M60 9 V111 M9 34 H111" stroke="var(--win-frame)" strokeWidth="3.4" />
    <rect x="9" y="9" width="102" height="102" fill="none" stroke="var(--win-edge)" />
    <rect x="-4" y="118" width="128" height="9" rx="2" fill="var(--win-frame)" stroke="var(--win-edge)" />
  </svg>
);

export default DoorWindow;
