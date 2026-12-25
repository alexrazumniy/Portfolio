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
  // відходи: дворові контейнери, повні пакетів, і ворона-завсідниця
  3: (
    <>
      <Tree x={22} y={84} s={0.7} />
      <path d="M12 104 H111 V112 H12 Z" fill="#b9b4a6" />
      {[[27, "#4f8f55"], [70, "#4a7ea6"]].map(([x, c], i) => (
        <g key={x} transform={`translate(${x} 74)`}>
          <circle cx="9" cy="0" r="7" fill="#33383b" /><circle cx="20" cy="-3" r="8" fill={i ? "#e9e4d6" : "#4a5054"} /><circle cx="29" cy="0" r="6" fill={i ? "#33383b" : "#e9e4d6"} />
          <path d="M20 -11 l-2 -4 M20 -11 l3 -3.5" stroke="#777" strokeWidth="1.4" />
          <path d="M0 0 H37 L34 29 H3 Z" fill={c} />
          <path d="M-2 -1.5 H39 V3.5 H-2 Z" fill={c} /><path d="M-2 -1.5 H39 V3.5 H-2 Z" fill="#000" opacity="0.2" />
          <path d="M10 6 V26 M18.5 6 V26 M27 6 V26" stroke="#000" opacity="0.16" strokeWidth="2" />
          <circle cx="8" cy="31" r="2.6" fill="#333" /><circle cx="29" cy="31" r="2.6" fill="#333" />
        </g>
      ))}
      <g transform="translate(79 55)">
        <path d="M0 8 q2 -8 10 -7 q1 -4 5 -4 q4 0 4 4 l4 1.5 l-4 1 q-1 8 -9 8 l-9 1 Z" fill="#23272a" />
        <circle cx="16" cy="0" r="0.9" fill="#fff" /><path d="M8 11 v4 M11 11 v4" stroke="#23272a" strokeWidth="1.2" />
      </g>
      <path d="M61 108 l5 -5 l4 4 l-3 3 Z" fill="#fffdf4" stroke="#8d8877" strokeWidth="0.7" />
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

const DoorWindow = ({ no, place = "door" }) => (
  <svg className={`door__window${place === "room" ? " room__window" : ""}`} viewBox="0 0 120 134" aria-hidden="true">
    <defs>
      <linearGradient id={`dw-sky-${place}-${no}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="var(--sky-1)" />
        <stop offset="1" stopColor="var(--sky-2)" />
      </linearGradient>
      <clipPath id={`dw-clip-${place}-${no}`}><rect x="9" y="9" width="102" height="102" /></clipPath>
    </defs>
    <rect x="1" y="1" width="118" height="118" rx="3" fill="var(--win-frame)" stroke="var(--win-edge)" />
    <g clipPath={`url(#dw-clip-${place}-${no})`}>
      <rect x="9" y="9" width="102" height="102" fill={`url(#dw-sky-${place}-${no})`} />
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
