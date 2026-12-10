import { playChime } from "../utils/sound";

// Новорічне оформлення біля шапки: ялинкові кульки на нитках (кожна дзвенить своєю нотою) і маленька ялинка з вогниками.
// Десктоп: 10 кульок ліворуч від шапки, ялинка праворуч. Вужчі екрани й телефон: 3 кульки й ялинка під шапкою.
const BALLS = [
  // left %, довжина нитки px, розмір px, колір
  [8, 34, 16, "#d9342b"], [20, 58, 13, "#f2c230"], [31, 22, 18, "#2f7fd8"], [42, 74, 14, "#e5e9ef"],
  [52, 40, 17, "#3a9b4a"], [61, 64, 12, "#c73fa0"], [70, 28, 15, "#ff8a2a"], [79, 50, 16, "#d9342b"],
  [88, 18, 13, "#f2c230"], [96, 44, 14, "#2f7fd8"],
];
const MOBILE = [0, 2, 4];

const Ball = ({ i, left, len, size, color }) => {
  const ring = (e) => {
    playChime(i);
    const el = e.currentTarget;
    el.classList.remove("xball--ring");
    void el.offsetWidth; // перезапуск анімації
    el.classList.add("xball--ring");
  };
  return (
    <span className="xball" style={{ left: `${left}%`, "--len": `${len}px`, "--size": `${size}px`, "--c": color }}
      onPointerEnter={(e) => e.pointerType !== "touch" && ring(e)} onClick={ring} onAnimationEnd={(e) => e.currentTarget.classList.remove("xball--ring")}>
      <i className="xball__thread" />
      <i className="xball__cap" />
      <b className="xball__glass" />
    </span>
  );
};

const Tree = () => (
  <svg className="xtree" viewBox="0 0 40 52" aria-hidden="true">
    <path d="M20 2 L30 16 H25 L34 28 H28 L38 42 H2 L12 28 H6 L15 16 H10 Z" className="xtree__body" />
    <rect x="17" y="42" width="6" height="7" rx="1" className="xtree__trunk" />
    <path d="M20 0.5 l1.4 2.9 3.2.4-2.3 2.2.6 3.1L20 7.6l-2.9 1.5.6-3.1-2.3-2.2 3.2-.4Z" className="xtree__star" />
    {[[20, 13], [15, 21], [25, 22], [12, 33], [20, 30], [28, 34], [9, 39], [17, 38], [24, 39], [32, 39]].map(([x, y], k) => (
      <circle key={k} cx={x} cy={y} r="1.6" className={`xtree__light xtree__light--${k % 4}`} style={{ animationDelay: `${(k * 0.37) % 1.6}s` }} />
    ))}
  </svg>
);

const Holiday = () => (
  <div className="holiday" aria-hidden="true">
    <div className="holiday__balls holiday__balls--wide">
      {BALLS.map(([l, len, s, c], i) => <Ball key={i} i={i} left={l} len={len} size={s} color={c} />)}
    </div>
    <div className="holiday__balls holiday__balls--narrow">
      {MOBILE.map((n, k) => { const [, len, s, c] = BALLS[n]; return <Ball key={k} i={n} left={18 + k * 32} len={[10, 22, 14][k]} size={Math.min(s, 13)} color={c} />; })}
    </div>
    <div className="holiday__tree"><Tree /></div>
  </div>
);

export default Holiday;
