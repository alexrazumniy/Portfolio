// Стіл у кабінеті з речами, що пасують до послуги, і невеликим жартом на кожному.
// Той самий малюнок стоїть у кімнаті за дверима й унизу розкритого кабінету. Стільниця — на висоті y = 96.
const LINE = "#3d3326";

const Papers = ({ x, n = 4, w = 34 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => (
      <rect key={i} x={x + (i % 2 ? 1.6 : 0)} y={92 - i * 4} width={w} height="4" rx="0.8" fill={i % 3 === 1 ? "#cfe3bd" : "#fffdf4"} stroke="#b9a981" strokeWidth="0.7" />
    ))}
  </g>
);

const Mug = ({ x, c = "#c4573f" }) => (
  <g>
    <path d={`M${x + 10} 86 h3 a3.4 3.4 0 0 1 0 6.8 h-3`} fill="none" stroke={c} strokeWidth="2" />
    <path d={`M${x} 84 h11 v9 a3 3 0 0 1 -3 3 h-5 a3 3 0 0 1 -3 -3 Z`} fill={c} />
    <path className="desk__steam" d={`M${x + 3.5} 81 q-2 -3 0 -5 t0 -5 M${x + 7.5} 81 q-2 -3 0 -5 t0 -5`} stroke="#b7ab93" strokeWidth="1.1" fill="none" strokeLinecap="round" />
  </g>
);

const scenes = {
  // викиди: задоволена фабричка на столі пускає квіточки замість диму; поруч — печатка й папка
  1: (
    <>
      <Papers x={8} n={5} />
      <g transform="rotate(-7 25 70)">
        <path d="M18 76 h14 v-3 h-5 v-7 a3.6 3.6 0 1 0 -4 0 v7 h-5 Z" fill="#8f3f2c" stroke={LINE} strokeWidth="0.8" />
        <rect x="16.5" y="75" width="17" height="3" rx="1" fill="#5a2a1f" />
      </g>
      <path d="M58 96 V66 l13 8 V66 l13 8 V66 l13 8 V96 Z" fill="#dd9a72" stroke={LINE} strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M99 96 L101 48 H111 L113 96 Z" fill="#f3ecdd" stroke={LINE} strokeWidth="1.2" />
      <path d="M100.7 55 H111.3 L111.7 62 H100.3 Z" fill="#c4573f" />
      <circle cx="70" cy="84" r="1.9" fill={LINE} /><circle cx="84" cy="84" r="1.9" fill={LINE} />
      <path d="M72 88 q5 5 10 0" fill="none" stroke={LINE} strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="66" cy="88.5" r="2.2" fill="#f08c7a" opacity="0.7" /><circle cx="88" cy="88.5" r="2.2" fill="#f08c7a" opacity="0.7" />
      <g className="desk__puff">
        {[[107, 38, 1, "#f2b63c"], [118, 25, 0.8, "#e88fb0"], [104, 14, 0.62, "#8cc26a"]].map(([x, y, s, c]) => (
          <g key={c} transform={`translate(${x} ${y}) scale(${s})`}>
            {[0, 72, 144, 216, 288].map((a) => <circle key={a} r="4.2" cy="-5" fill={c} transform={`rotate(${a})`} />)}
            <circle r="3" fill="#fff7dc" />
          </g>
        ))}
      </g>
      <Mug x={130} c="#4b8f4a" />
    </>
  ),
  // оцінка впливу: на товстому звіті звила гніздо пташка — вплив оцінює особисто; вазон під лінійкою
  2: (
    <>
      <Papers x={12} n={9} w={46} />
      <path d="M17 60 q18 13 36 0 l-3.5 -4 h-29 Z" fill="#8b6237" stroke={LINE} strokeWidth="1" />
      <path d="M19 58 l8 4 M30 56 l6 7 M44 57 l-7 5 M50 58 l-8 5" stroke="#c49a5e" strokeWidth="1.3" />
      <g className="desk__nod">
        <path d="M24 55 a11 10 0 0 1 22 0 Z" fill="#5a9bd0" stroke={LINE} strokeWidth="1" />
        <circle cx="42" cy="42" r="7" fill="#5a9bd0" stroke={LINE} strokeWidth="1" />
        <path d="M48.5 41 l6.5 2 l-6.5 2.5 Z" fill="#f2b63c" stroke={LINE} strokeWidth="0.8" />
        <circle cx="43.5" cy="41" r="3.4" fill="#fff" stroke={LINE} strokeWidth="1.1" /><circle cx="44.3" cy="41.2" r="1.4" fill={LINE} />
        <path d="M40 41 h-4.5" stroke={LINE} strokeWidth="1.1" />
      </g>
      <path d="M84 80 h28 l-3.6 16 h-20.8 Z" fill="#c9714a" stroke={LINE} strokeWidth="1.1" /><rect x="82" y="76" width="32" height="5.5" rx="1.5" fill="#d98359" stroke={LINE} strokeWidth="1" />
      <path d="M98 76 V48" stroke="#5a8a3c" strokeWidth="2.6" />
      <path d="M98 66 q-16 0 -17 -13 q15 0 17 13 M98 60 q15 -1 16 -14 q-15 1 -16 14 M98 49 q-9 -8 0 -19 q9 11 0 19" fill="#6cb356" stroke="#3f7a34" strokeWidth="1" />
      <rect x="120" y="28" width="9" height="68" rx="1" fill="#f2cf63" stroke={LINE} strokeWidth="1" />
      <path d="M120 38 h4 M120 48 h5.5 M120 58 h4 M120 68 h5.5 M120 78 h4 M120 88 h5.5" stroke={LINE} strokeWidth="1" />
      <Mug x={136} />
    </>
  ),
  // відходи: з відра на столі визирає єнот-інспектор, поруч недогризок і бананова шкірка
  3: (
    <>
      <g className="desk__peek">
        <path d="M50 40 l3 -11 l9 6 Z M86 40 l-3 -11 l-9 6 Z" fill="#7d8487" stroke={LINE} strokeWidth="1" strokeLinejoin="round" />
        <path d="M47 62 q-1 -28 21 -29 q22 1 21 29 Z" fill="#9aa2a5" stroke={LINE} strokeWidth="1.1" />
        <path d="M49 50 q8 -9 17 -2 l2 4 l2 -4 q9 -7 17 2 q-6 9 -15 5 l-4 -2 l-4 2 q-9 4 -15 -5" fill="#3c4144" />
        <circle cx="59.5" cy="49" r="3" fill="#fff" /><circle cx="76.5" cy="49" r="3" fill="#fff" />
        <circle cx="60.3" cy="49.5" r="1.5" fill="#111" /><circle cx="75.7" cy="49.5" r="1.5" fill="#111" />
        <ellipse cx="68" cy="56" rx="3" ry="2.1" fill="#111" />
      </g>
      <path d="M44 62 H92 L88 96 H48 Z" fill="#4b9a52" stroke={LINE} strokeWidth="1.2" />
      <rect x="41" y="59" width="54" height="6" rx="2" fill="#5fb166" stroke={LINE} strokeWidth="1.1" />
      <path d="M53 62 q-3 -7 1 -7 q4 0 3 7 M79 62 q-1 -7 3 -7 q4 0 1 7" fill="#7d8487" stroke={LINE} strokeWidth="1" />
      <path d="M68 73 l8 13.5 h-16 Z" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M108 96 q-3 -3 1 -5 q3 -4 0 -8 q-3 -3 2 -4 h7 q5 1 2 4 q-3 4 0 8 q4 2 1 5 Z" fill="#fff3cf" stroke={LINE} strokeWidth="1" />
      <path d="M108 81 q-1 -5 7 -4 q8 -1 7 4 Z M107 96 q0 -4 8 -4 q8 0 8 4 Z" fill="#d2503f" stroke={LINE} strokeWidth="1" /><path d="M115 77 q0 -5 4 -6" stroke="#6b4a26" strokeWidth="1.6" fill="none" />
      <path d="M126 95 q9 -3 11 -12 q3 7 1 9 q7 -2 13 3 q-8 2 -12 1 q-6 1 -13 -1 Z" fill="#f4cf4a" stroke={LINE} strokeWidth="1" strokeLinejoin="round" />
      <Papers x={6} n={3} w={30} />
      <path d="M11 70 l19 -2 l1.5 14 l-19 2 Z" fill="#fff" stroke={LINE} strokeWidth="0.9" /><path d="M15 75 l1.5 1.7 l2.5 -3.3 M22 74.5 l5.5 -0.6 M15.5 80 l1.5 1.5 l2.5 -3 M22.5 79.5 l5.5 -0.6" stroke="#4b9a52" strokeWidth="1.1" fill="none" />
    </>
  ),
  // моніторинг: мікроскоп, графік і колба, у якій рибка сама перевіряє якість води
  4: (
    <>
      <path d="M27 57 q19 3 17 19 q-1 11 -14 17" fill="none" stroke={LINE} strokeWidth="7" /><path d="M27 57 q19 3 17 19 q-1 11 -14 17" fill="none" stroke="#4d6473" strokeWidth="5" />
      <rect x="9" y="91" width="36" height="5" rx="1.5" fill="#4d6473" stroke={LINE} strokeWidth="1" />
      <path d="M17 50 l8 -4.5 l14 25 l-8 4.5 Z" fill="#6d8796" stroke={LINE} strokeWidth="1" /><path d="M14 47 l9 -5 l3 5 l-9 5 Z" fill="#33424c" /><path d="M31.5 75.5 l5 -3 l2.6 4.4 l-5 3 Z" fill="#33424c" />
      <rect x="24" y="82" width="19" height="2.8" rx="1" fill="#33424c" />
      <path d="M66 42 h14 M69 42 v17 L55 88 q-2 8 6 8 h24 q8 0 6 -8 L77 59 V42" fill="#eef8fb" stroke={LINE} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M62.5 74 h21 L90 88 q2 7 -5 7 h-24 q-7 0 -5 -7 Z" fill="#7cc4e6" />
      <g className="desk__fish">
        <path d="M66 85 q7 -7 14 0 q-7 7 -14 0 M66 85 l-5 -4 v8 Z" fill="#f28a3c" stroke={LINE} strokeWidth="0.9" strokeLinejoin="round" />
        <circle cx="76" cy="83.5" r="1.9" fill="#fff" stroke={LINE} strokeWidth="0.7" /><circle cx="76.5" cy="83.5" r="0.8" fill="#111" />
      </g>
      <g className="desk__puff"><circle cx="80" cy="76" r="1.5" fill="#fff" /><circle cx="73" cy="66" r="2" fill="#bfe4f3" /><circle cx="75" cy="52" r="1.5" fill="#bfe4f3" /></g>
      <path d="M103 54 h34 v32 h-34 Z" fill="#fffdf4" stroke={LINE} strokeWidth="1.2" /><path d="M108 96 l6 -10 M132 96 l-6 -10" stroke={LINE} strokeWidth="1.6" />
      <path d="M107 80 l6 -7 l6 4 l6 -11 l8 -5" stroke="#d2503f" strokeWidth="1.9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M107 59.5 h12 M107 63.5 h8" stroke="#a9b7a0" strokeWidth="1.4" />
      <Mug x={141} c="#3f7fc0" />
    </>
  ),
  // вебінструменти: комп'ютер із картою й дашбордом, на ньому спить кіт, а мишка — справжня
  5: (
    <>
      <path d="M58 84 h16 l3 12 h-22 Z" fill="#7b858b" stroke={LINE} strokeWidth="1" />
      <rect x="24" y="36" width="84" height="50" rx="4" fill="#39444b" stroke={LINE} strokeWidth="1.2" />
      <rect x="28.5" y="40.5" width="75" height="41" fill="#cfe9c4" />
      <path d="M28.5 62 q14 -10 27 -2 t24 -5 t24 2 V81.5 H28.5 Z" fill="#a5d391" /><path d="M46 81.5 q3 -15 15 -20 t13 -21" stroke="#79bfe4" strokeWidth="4.5" fill="none" />
      <path d="M28.5 72 h40" stroke="#fff" strokeWidth="1.8" />
      <rect x="66" y="40.5" width="37.5" height="41" fill="#fffdf4" />
      <path d="M70 47.5 h17 M70 52 h11" stroke="#a9b7a0" strokeWidth="1.8" />
      <path d="M70 58 h29.5" stroke="#f4dfa6" strokeWidth="2.6" /><path d="M70 58 h25" stroke="#e0a21f" strokeWidth="2.6" />
      <path d="M72.5 77.5 v-8 M78.7 77.5 v-13 M84.9 77.5 v-6 M91.1 77.5 v-10 M97.3 77.5 v-14.5" stroke="#0f86a8" strokeWidth="4" />
      {[[38, 58, "#d2503f"], [54, 69, "#e0a21f"]].map(([x, y, c]) => (
        <g key={x}><path d={`M${x} ${y} q-5 -7 -5 -9.5 a5 5 0 0 1 10 0 q0 2.5 -5 9.5 Z`} fill={c} /><circle cx={x} cy={y - 9.5} r="1.8" fill="#fff" /></g>
      ))}
      <g className="desk__cat">
        <path d="M48 36 q0 -14 22 -14 q22 0 23 14 Z" fill="#e79a4d" stroke={LINE} strokeWidth="1.1" />
        <path d="M66 23 q2 4 0 8 M74 22.5 q2 4 0 8 M82 24.5 q2 4 0 7" stroke="#b96a24" strokeWidth="1.8" fill="none" />
        <path d="M37 24 l1 -9 l7 4.5 h4 l7 -4.5 l1 9 q2 12 -10 12 q-12 0 -10 -12" fill="#f0a95e" stroke={LINE} strokeWidth="1.1" strokeLinejoin="round" />
        <path d="M41 27 q2 2 4 0 M49 27 q2 2 4 0 M45.5 30.5 h3 l-1.5 1.5 Z" stroke={LINE} strokeWidth="1.1" fill="none" strokeLinecap="round" />
      </g>
      <path className="desk__tail" d="M91 33 q9 2 8 13 t5 11" stroke="#e79a4d" strokeWidth="4.6" fill="none" strokeLinecap="round" />
      <path d="M26 96 l3 -5 h38 l3 5 Z" fill="#dfe3e4" stroke={LINE} strokeWidth="0.9" /><path d="M31 93.5 h34" stroke="#8b949a" strokeWidth="1.3" strokeDasharray="2.4 1.4" />
      <path d="M112 95 q9 4 14 -3 t10 -6" stroke="#d9a3a3" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M90 96 q0 -12 13 -12 q11 0 11 12 Z" fill="#a9adb0" stroke={LINE} strokeWidth="1" /><circle cx="97" cy="84.5" r="3.7" fill="#c3c7c9" stroke={LINE} strokeWidth="0.9" />
      <circle cx="93.5" cy="91" r="1.1" fill="#111" /><circle cx="89.8" cy="94" r="1.2" fill="#e88f9d" />
      <Mug x={138} c="#7a5bb0" />
    </>
  ),
};

const DeskScene = ({ no, className = "" }) => (
  <svg className={`desk ${className}`} viewBox="0 0 160 142" aria-hidden="true">
    <path d="M14 104 h9 l-2 37 h-5 Z M137 104 h9 l-2 37 h-5 Z" fill="var(--desk-2)" />
    <rect x="50" y="104" width="60" height="15" fill="var(--desk-2)" /><circle cx="80" cy="111.5" r="2.2" fill="#e8c35a" />
    <rect x="2" y="96" width="156" height="8" rx="2" fill="var(--desk-1)" />
    <rect x="2" y="102" width="156" height="2" rx="1" fill="#000" opacity="0.16" />
    {scenes[no]}
  </svg>
);

export default DeskScene;
