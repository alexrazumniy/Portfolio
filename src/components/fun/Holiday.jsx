import { useEffect, useRef, useState } from "react";
import { playChime, playRain } from "../utils/sound";

// Новорічне оформлення шапки: 7 різних ялинкових іграшок рівномірно висять під меню від «Головна» до «Зв'язатися»,
// кожна дзвенить своєю нотою; маленька ялинка з вогниками праворуч. На телефоні — 3 іграшки й ялинка під шапкою.
const TOYS = [
  // тип, довжина нитки, розмір, колір — сім різних іграшок (товсті, об'ємні, висять ближче до верху)
  ["ball-star", 6, 34, "#d9342b"], ["bell", 14, 33, "#e9b730"], ["reindeer", 4, 36, "#a8693a"],
  ["cone", 12, 34, "#9a6a3a"], ["snowflake", 6, 36, "#7fc4ff"], ["star", 15, 34, "#f2c230"],
  ["ball-stripe", 8, 34, "#2f7fd8"],
];
const MOBILE = [0, 1, 4];
// на десктопі — 12 іграшок (7 основних + 5 додаткових, перемішані); на телефоні лишається 7
const EXTRA = [
  ["ball-dots", 10, 33, "#3a9b4a"], ["snowflake", 6, 32, "#a9d6ff"], ["snowflake", 13, 34, "#b8e0ff"],
  ["ball-star", 9, 33, "#c73fa0"], ["star", 5, 32, "#e8e8f0"],
];
// 3 сніжинки — далеко одна від одної (позиції 1, 6, 11)
const ALL = [TOYS[0], EXTRA[1], EXTRA[0], TOYS[2], TOYS[3], TOYS[5], TOYS[4], EXTRA[3], TOYS[1], TOYS[6], EXTRA[4], EXTRA[2]];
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
        <defs>
          <linearGradient id={`bell${color.slice(1)}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0.55" /><stop offset="0.3" stopColor={color} /><stop offset="1" stopColor="#000" stopOpacity="0.35" /></linearGradient>
        </defs>
        <path d="M12 1.6c-4.9 0-7.6 3.6-7.6 8.6v3.8L1.6 19.2h20.8L19.6 14v-3.8c0-5-2.7-8.6-7.6-8.6Z" fill={color} stroke="#8a640e" strokeWidth="0.9" />
        <path d="M12 1.6c-4.9 0-7.6 3.6-7.6 8.6v3.8L1.6 19.2h20.8L19.6 14v-3.8c0-5-2.7-8.6-7.6-8.6Z" fill={`url(#bell${color.slice(1)})`} />
        <path d="M2.2 18.4h19.6" stroke="#b5179e" strokeWidth="2" strokeLinecap="round" />
        <circle cx="12" cy="21.2" r="2.6" fill="#c79a1d" stroke="#8a640e" strokeWidth="0.7" />
        <ellipse cx="8" cy="7.6" rx="1.8" ry="3.6" fill="#fff" opacity="0.6" transform="rotate(14 8 7.6)" />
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
  if (type === "reindeer")
    return (
      <svg viewBox="0 0 24 24" className="xtoy__svg">
        <path d="M7.5 8.5C6 6.5 4.2 6 3 3.6M6 7.2C4.4 7.6 3 6.8 2 5.4M16.5 8.5C18 6.5 19.8 6 21 3.6M18 7.2c1.6.4 3-.4 4-1.8" fill="none" stroke="#6b4a2a" strokeWidth="1.5" strokeLinecap="round" />
        <ellipse cx="6.4" cy="10.2" rx="2.6" ry="1.5" fill={color} transform="rotate(-25 6.4 10.2)" />
        <ellipse cx="17.6" cy="10.2" rx="2.6" ry="1.5" fill={color} transform="rotate(25 17.6 10.2)" />
        <path d="M12 7.2c4 0 6.3 2.2 6.3 5.6 0 3.8-2.3 7.8-6.3 7.8s-6.3-4-6.3-7.8c0-3.4 2.3-5.6 6.3-5.6Z" fill={color} stroke="#7a4a22" strokeWidth="0.8" />
        <ellipse cx="12" cy="17.2" rx="3.4" ry="2.9" fill="#e2b88a" />
        <circle cx="9.3" cy="12.2" r="1" fill="#2a1a0a" /><circle cx="14.7" cy="12.2" r="1" fill="#2a1a0a" />
        <circle cx="9.6" cy="11.9" r="0.35" fill="#fff" /><circle cx="15" cy="11.9" r="0.35" fill="#fff" />
        <circle cx="12" cy="16.4" r="1.7" fill="#e0262e" /><circle cx="11.4" cy="15.9" r="0.5" fill="#ff9a9a" />
      </svg>
    );
  if (type === "icicle")
    return (
      <svg viewBox="0 0 24 24" className="xtoy__svg">
        <defs>
          <linearGradient id="icicleG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" /><stop offset="0.45" stopColor={color} /><stop offset="1" stopColor="#7fa6cf" /></linearGradient>
        </defs>
        <path d="M4.4 1h15.2l-1.3 6.2 1 3.6-3 5.2.6 3.2L12 23.6 7.1 19.2l.6-3.2-3-5.2 1-3.6z" fill="url(#icicleG)" stroke="#6f9bc8" strokeWidth="0.9" strokeLinejoin="round" />
        <path d="M8 3.4l-.6 8.6" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
        <path d="M15.2 9.4l.2 6" stroke="#fff" strokeWidth="1" strokeLinecap="round" opacity="0.5" />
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
      <radialGradient id="ballShade" cx="40%" cy="35%" r="75%"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.38" /></radialGradient>
      <circle cx="12" cy="12.5" r="11.2" fill={`url(#g${color.slice(1)})`} stroke="rgba(0,0,0,.3)" strokeWidth="0.7" />
      <circle cx="12" cy="12.5" r="11.2" fill="url(#ballShade)" />
      {type === "ball-star" && <path d={STAR} transform="translate(5.4 6.6) scale(0.55)" fill="#fff6c8" opacity="0.95" />}
      {type === "ball-stripe" && <path d="M2.4 11.5c3 1.6 16.2 1.6 19.2 0M2.6 15c3 1.6 15.8 1.6 18.8 0" stroke="#fff6c8" strokeWidth="1.4" fill="none" />}
      {type === "ball-dots" && [[8, 10], [15, 9], [11, 15], [17, 15], [6.5, 15.5]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.1" fill="#fff6c8" />)}
      <ellipse cx="8" cy="7.6" rx="3.2" ry="1.9" fill="#fff" opacity="0.7" transform="rotate(-35 8 7.6)" />
      <path d="M18.6 17.6a8.6 8.6 0 0 1-10.8 3.2" stroke="#fff" strokeWidth="1.1" fill="none" strokeLinecap="round" opacity="0.35" />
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

// Дід Мороз у лівому куті: по кліку усміхається
const Santa = () => {
  const [smile, setSmile] = useState(false);
  const t = useRef(0);
  useEffect(() => () => clearTimeout(t.current), []);
  const go = () => {
    playChime(4);
    setSmile(true);
    clearTimeout(t.current);
    t.current = setTimeout(() => setSmile(false), 1800);
  };
  // при наведенні: повільно усміхається, при відведенні — повертається
  const hover = (e) => {
    if (e.pointerType === "touch") return;
    clearTimeout(t.current);
    setSmile(true);
  };
  const leave = (e) => {
    if (e.pointerType === "touch") return;
    clearTimeout(t.current);
    t.current = setTimeout(() => setSmile(false), 500);
  };
  return (
    <svg className={`xsanta${smile ? " xsanta--smile" : ""}`} viewBox="0 0 48 56" aria-hidden="true" onClick={go} onPointerEnter={hover} onPointerLeave={leave}>
      <path d="M8 22C8 8 16 2 28 3c5 .5 9 3 10 8l-4 1c-3-3-9-4-14-2-5 2-8 7-8 12Z" fill="#d9342b" />
      <path d="M28 3c5 .5 9 3 10 8l5-1c1-4-1-8-6-9-4-1-7 0-9 2Z" fill="#c22a22" />
      <circle cx="42" cy="10" r="4.2" fill="#fff" stroke="#e6e6ee" strokeWidth="0.6" />
      <ellipse cx="24" cy="22" rx="17" ry="6" fill="#fff" stroke="#e6e6ee" strokeWidth="0.6" />
      <path d="M9 24c0 12 6 17 15 17s15-5 15-17Z" fill="#f6cfa8" />
      <path d="M5 26c-2 12 3 26 19 27 16-1 21-15 19-27-4 3-6 8-9 9-3-3-7-4-10-4s-7 1-10 4c-3-1-5-6-9-9Z" fill="#fff" stroke="#e6e6ee" strokeWidth="0.7" />
      <ellipse cx="24" cy="30.5" rx="8" ry="5" fill="#f6cfa8" />
      <ellipse cx="14.5" cy="30" rx="3" ry="2.4" className="xsanta__cheek" />
      <ellipse cx="33.5" cy="30" rx="3" ry="2.4" className="xsanta__cheek" />
      <circle cx="24" cy="29.5" r="3.4" fill="#ee8f7e" />
      <g className="xsanta__eyes">
        <circle cx="18.5" cy="25.2" r="1.5" fill="#2a2a3a" /><circle cx="29.5" cy="25.2" r="1.5" fill="#2a2a3a" />
      </g>
      <g className="xsanta__eyes-happy" fill="none" stroke="#2a2a3a" strokeWidth="1.6" strokeLinecap="round">
        <path d="M16.6 26c1-2 3-2 4 0" /><path d="M27.6 26c1-2 3-2 4 0" />
      </g>
      <path d="M12 34c4-4 20-4 24 0-3 2-6 2.4-12 2.4S15 36 12 34Z" fill="#fff" />
      <path className="xsanta__mouth" d="M19.5 37.6q4.5 1.2 9 0" fill="none" stroke="#a8322a" strokeWidth="1.6" strokeLinecap="round" />
      <path className="xsanta__grin" d="M18.5 36.8q5.5 6 11 0Z" fill="#8f2323" stroke="#8f2323" strokeWidth="0.8" strokeLinejoin="round" />
      <path className="xsanta__teeth" d="M20 37.2h8c-.8 1.4-2 1.8-4 1.8s-3.2-.4-4-1.8Z" fill="#fff" />
    </svg>
  );
};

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
      <div className="holiday__santa"><Santa /></div>
      <div className="holiday__tree"><Tree /></div>
    </div>
  );
};

export default Holiday;
