import { useEffect, useRef, useState } from "react";
import { playChime, playRain } from "../utils/sound";

// Новорічне оформлення шапки: 7 різних ялинкових іграшок рівномірно висять під меню від «Головна» до «Зв'язатися»,
// кожна дзвенить своєю нотою; маленька ялинка з вогниками праворуч. На телефоні — 3 іграшки й ялинка під шапкою.
const TOYS = [
  // тип, довжина нитки, розмір, колір — сім різних іграшок (товсті, об'ємні, висять ближче до верху)
  ["ball-star", 6, 34, "#d9342b"], ["bell", 14, 33, "#e9b730"], ["icicle", 4, 36, "#cfe6ff"],
  ["cone", 12, 34, "#9a6a3a"], ["snowflake", 6, 36, "#7fc4ff"], ["star", 15, 34, "#f2c230"],
  ["ball-stripe", 8, 34, "#2f7fd8"],
];
const MOBILE = [0, 1, 4];
// на десктопі — 12 іграшок (7 основних + 5 додаткових, перемішані); на телефоні лишається 7
const EXTRA = [
  ["ball-dots", 10, 33, "#3a9b4a"], ["bell", 6, 32, "#c9ced6"], ["snowflake", 13, 34, "#b8e0ff"],
  ["ball-star", 9, 33, "#c73fa0"], ["star", 5, 32, "#e8e8f0"],
];
const ALL = [TOYS[0], EXTRA[0], TOYS[1], TOYS[2], EXTRA[1], TOYS[3], TOYS[4], EXTRA[2], TOYS[5], EXTRA[3], TOYS[6], EXTRA[4]];
const STAR = "M12 2.2l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.1l-5.8 3.1 1.1-6.5L2.6 9.1l6.5-.9z";

const Toy = ({ type, color }) => {
  if (type === "star")
    return (
      <svg viewBox="0 0 24 24" className="xtoy__svg">
        <path d={STAR} fill={color} stroke="#a77d12" strokeWidth="0.8" />
        <path d="M12 5.2l1.8 3.7" stroke="#fff6c8" strokeWidth="1.2" strokeLinecap="round" opacity="0.9" />
      </svg>
    );
  if (type === "bell")
    return (
      <svg viewBox="0 0 24 24" className="xtoy__svg">
        <path d="M12 3c-3.8 0-6 3-6 7v4.2L4 18h16l-2-3.8V10c0-4-2.2-7-6-7Z" fill={color} stroke="#9a7412" strokeWidth="0.8" />
        <path d="M4.6 17.6h14.8" stroke="#b5179e" strokeWidth="1.6" />
        <circle cx="12" cy="20" r="2" fill="#b38a1a" />
        <path d="M9 6.5c-1 1-1.4 2.4-1.4 4" stroke="#fff6c8" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.85" />
      </svg>
    );
  if (type === "cone")
    return (
      <svg viewBox="0 0 24 24" className="xtoy__svg">
        <path d="M12 2c4 2.5 6 7 5.4 12-.5 4.3-2.6 7.5-5.4 8-2.8-.5-4.9-3.7-5.4-8C6 9 8 4.5 12 2Z" fill={color} stroke="#5e3d1c" strokeWidth="0.7" />
        {[6, 9.5, 13, 16.5].map((y) => <path key={y} d={`M7.2 ${y + 1}q4.8 -3 9.6 0`} stroke="#5e3d1c" strokeWidth="0.8" fill="none" />)}
        <path d="M12 3v18" stroke="#5e3d1c" strokeWidth="0.6" opacity="0.6" />
        <path d="M9 5.5l-1 3" stroke="#fff" strokeWidth="0.9" strokeLinecap="round" opacity="0.6" />
        <path d="M8 4.5l1.6 1.4M15.5 8l1 1M7.5 13l1 1" stroke="#fff" strokeWidth="1" strokeLinecap="round" opacity="0.9" />
      </svg>
    );
  if (type === "snowflake")
    return (
      <svg viewBox="0 0 24 24" className="xtoy__svg">
        <g stroke={color} strokeWidth="1.6" strokeLinecap="round" fill="none">
          {[0, 60, 120].map((r) => (
            <g key={r} transform={`rotate(${r} 12 12)`}>
              <path d="M12 2v20M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5" />
            </g>
          ))}
        </g>
        <circle cx="12" cy="12" r="2" fill="#fff" stroke={color} strokeWidth="1" />
      </svg>
    );
  if (type === "icicle")
    return (
      <svg viewBox="0 0 24 24" className="xtoy__svg">
        <path d="M8 1h8l-1.2 4 1 3.2-1.4 4.2.8 3.4L12 23l-3.2-7.2.8-3.4-1.4-4.2 1-3.2z" fill={color} stroke="#7fa6cf" strokeWidth="0.7" />
        <path d="M10.3 3.5l1 9" stroke="#fff" strokeWidth="1" strokeLinecap="round" opacity="0.8" />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 24" className="xtoy__svg">
      <defs>
        <radialGradient id={`g${color.slice(1)}`} cx="38%" cy="34%" r="70%">
          <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="0.25" stopColor={color} />
          <stop offset="1" stopColor={color} stopOpacity="1" />
        </radialGradient>
      </defs>
      <circle cx="12" cy="13" r="10" fill={`url(#g${color.slice(1)})`} stroke="rgba(0,0,0,.25)" strokeWidth="0.6" />
      {type === "ball-star" && <path d={STAR} transform="translate(5.4 6.6) scale(0.55)" fill="#fff6c8" opacity="0.95" />}
      {type === "ball-stripe" && <path d="M2.4 11.5c3 1.6 16.2 1.6 19.2 0M2.6 15c3 1.6 15.8 1.6 18.8 0" stroke="#fff6c8" strokeWidth="1.4" fill="none" />}
      {type === "ball-dots" && [[8, 10], [15, 9], [11, 15], [17, 15], [6.5, 15.5]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.1" fill="#fff6c8" />)}
      <ellipse cx="8.4" cy="8.6" rx="2.6" ry="1.6" fill="#fff" opacity="0.55" transform="rotate(-35 8.4 8.6)" />
    </svg>
  );
};

const Ornament = ({ i, left, len, size, type, color }) => {
  const ring = (e) => {
    playChime(i);
    const el = e.currentTarget;
    el.classList.remove("xball--ring");
    void el.offsetWidth; // перезапуск анімації
    el.classList.add("xball--ring");
  };
  return (
    <span className="xball" style={{ left: `${left}%`, "--len": `${len}px`, "--size": `${size}px` }}
      onPointerEnter={(e) => e.pointerType !== "touch" && ring(e)} onClick={ring} onAnimationEnd={(e) => e.currentTarget.classList.remove("xball--ring")}>
      <i className="xball__thread" />
      <i className="xball__cap" />
      <span className="xball__toy"><Toy type={type} color={color} /></span>
    </span>
  );
};

const Tree = () => (
  <svg className="xtree" viewBox="0 0 40 52" aria-hidden="true" onPointerEnter={(e) => e.pointerType !== "touch" && playRain()} onClick={() => playRain()}>
    <path d="M20 2 L30 16 H25 L34 28 H28 L38 42 H2 L12 28 H6 L15 16 H10 Z" className="xtree__body" />
    <rect x="17" y="42" width="6" height="7" rx="1" className="xtree__trunk" />
    <path className="xtree__tinsel xtree__tinsel--a" d="M13.5 18 Q20 23 26.5 18" />
    <path className="xtree__tinsel xtree__tinsel--b" d="M9 28 Q20 35 31 28" />
    <path className="xtree__tinsel xtree__tinsel--c" d="M5.5 39 Q20 47 34.5 39" />
    <path d="M20 0.5 l1.4 2.9 3.2.4-2.3 2.2.6 3.1L20 7.6l-2.9 1.5.6-3.1-2.3-2.2 3.2-.4Z" className="xtree__star" />
    {[[20, 13], [15, 21], [25, 22], [12, 33], [20, 30], [28, 34], [9, 39], [17, 38], [24, 39], [32, 39]].map(([x, y], k) => (
      <circle key={k} cx={x} cy={y} r="2" className={`xtree__light xtree__light--${k % 4}`} style={{ animationDelay: `${(k * 0.37) % 1.6}s` }} />
    ))}
  </svg>
);

const Holiday = () => {
  const ref = useRef(null);
  // смуга під пунктами меню від «Головна» до «Послуги»
  const [band, setBand] = useState(null);
  useEffect(() => {
    const measure = () => {
      const nav = ref.current?.parentElement;
      const items = nav?.querySelectorAll(".nav-list > li");
      if (!nav || !items || items.length < 3 || !items[0].offsetParent) return setBand(null);
      const n = nav.getBoundingClientRect();
      const a = items[0].getBoundingClientRect();
      const b = items[items.length - 1].getBoundingClientRect();
      setBand({ left: a.left - n.left, width: Math.max(120, b.right - a.left) });
    };
    measure();
    window.addEventListener("resize", measure);
    const t = setTimeout(measure, 800); // після завантаження шрифтів
    return () => { window.removeEventListener("resize", measure); clearTimeout(t); };
  }, []);

  return (
    <div className="holiday" ref={ref} aria-hidden="true">
      {band && (
        <div className="holiday__balls holiday__balls--wide" style={{ left: band.left, width: band.width }}>
          {ALL.map(([type, len, s, c], i) => <Ornament key={i} i={i} left={3 + i * (94 / (ALL.length - 1))} len={len} size={s} type={type} color={c} />)}
        </div>
      )}
      <div className="holiday__balls holiday__balls--narrow">
        {TOYS.map(([type, , s, c], i) => <Ornament key={i} i={i} left={4 + i * (92 / (TOYS.length - 1))} len={[6, 14, 5, 12, 7, 15, 9][i]} size={Math.min(s, 24)} type={type} color={c} />)}
      </div>
      <div className="holiday__tree"><Tree /></div>
    </div>
  );
};

export default Holiday;
