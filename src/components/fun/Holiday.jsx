import { useEffect, useRef, useState } from "react";
import { playChime, playRain } from "../utils/sound";

// Новорічне оформлення в полях біля шапки (широкий екран): Дід Мороз ліворуч, ялинка з вогниками праворуч.
// Де полів немає (телефон, вузьке вікно, збільшена сторінка), їх не видно: під шапкою лишається гілка (FirGarland.jsx).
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
      <defs>
        <radialGradient id="sSkin" cx="0.5" cy="0.42" r="0.65"><stop offset="0" stopColor="#fbdcc2" /><stop offset="0.7" stopColor="#eeb494" /><stop offset="1" stopColor="#d98d72" /></radialGradient>
        <linearGradient id="sHat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e5413a" /><stop offset="0.6" stopColor="#c42620" /><stop offset="1" stopColor="#8f1713" /></linearGradient>
        <radialGradient id="sFur" cx="0.5" cy="0.35" r="0.75"><stop offset="0" stopColor="#fff" /><stop offset="0.75" stopColor="#f1f1f6" /><stop offset="1" stopColor="#cfd2dc" /></radialGradient>
        <linearGradient id="sBeard" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="0.7" stopColor="#eceef4" /><stop offset="1" stopColor="#c3c8d6" /></linearGradient>
        <radialGradient id="sNose" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stopColor="#f6a897" /><stop offset="1" stopColor="#d8756a" /></radialGradient>
      </defs>
      {/* борода ззаду: ширша, спускається вниз */}
      <path d="M6.5 28C4 44 11 54.5 24 55.5 37 54.5 44 44 41.5 28 39.5 36 36 42 24 43 12 42 8.5 36 6.5 28Z" fill="url(#sBeard)" stroke="#bfc4d2" strokeWidth="0.5" />
      <path d="M11 40c2 6 6 10 11 12M37 40c-2 6-6 10-11 12M24 45v9M17 46c1 3 3 6 5 8M31 46c-1 3-3 6-5 8" fill="none" stroke="#c9cedb" strokeWidth="0.7" strokeLinecap="round" />
      {/* обличчя, злегка запрокинуте догори */}
      <path d="M10 22C9.6 36 14.6 43 24 43.4 33.4 43 38.4 36 38 22Z" fill="url(#sSkin)" />
      <ellipse cx="24" cy="23.6" rx="14.2" ry="3.4" fill="rgba(90,40,30,0.28)" />
      <ellipse className="xsanta__cheek" cx="14.2" cy="33.2" rx="3.4" ry="2.6" fill="#ef8f82" opacity="0.55" />
      <ellipse className="xsanta__cheek" cx="33.8" cy="33.2" rx="3.4" ry="2.6" fill="#ef8f82" opacity="0.55" />
      {/* очі дивляться вгору */}
      <g className="xsanta__eyes">
        <ellipse cx="17.6" cy="28.4" rx="3" ry="2.1" fill="#fff" stroke="#c28f7a" strokeWidth="0.4" />
        <ellipse cx="30.4" cy="28.4" rx="3" ry="2.1" fill="#fff" stroke="#c28f7a" strokeWidth="0.4" />
        <circle cx="18.2" cy="27.5" r="1.55" fill="#4b6f9c" /><circle cx="30.9" cy="27.5" r="1.55" fill="#4b6f9c" />
        <circle cx="18.2" cy="27.3" r="0.8" fill="#10151f" /><circle cx="30.9" cy="27.3" r="0.8" fill="#10151f" />
        <circle cx="18.6" cy="26.7" r="0.4" fill="#fff" /><circle cx="31.3" cy="26.7" r="0.4" fill="#fff" />
        <path d="M14.4 27.6c1.2-1.6 4.8-2 6.8-.2M27.2 27.4c2-1.8 5.6-1.4 6.8.2" fill="none" stroke="#7a4a3a" strokeWidth="0.7" strokeLinecap="round" />
      </g>
      <g className="xsanta__eyes-happy" fill="none" stroke="#5a3428" strokeWidth="1.1" strokeLinecap="round">
        <path d="M14.8 29c1.3-2.4 4.4-2.4 5.6 0" /><path d="M27.6 29c1.3-2.4 4.3-2.4 5.6 0" />
      </g>
      {/* піднятi кущисті брови */}
      <path d="M13 25.4c1.8-3 6.4-3.2 9 -.6-3-.6-6-.2-9 .6ZM26 24.8c2.6-2.8 7.2-2.4 9 .6-3-.8-6-1.2-9-.6Z" fill="#fff" stroke="#c4c8d4" strokeWidth="0.4" />
      {/* ніс */}
      <ellipse cx="24" cy="33.2" rx="3.6" ry="3.1" fill="url(#sNose)" />
      <ellipse cx="22.9" cy="32.2" rx="1.1" ry="0.8" fill="#fff" opacity="0.6" />
      {/* рот (видно, коли усміхається) */}
      <path className="xsanta__grin" d="M18.6 38.6q5.4 7 10.8 0Z" fill="#8a1f22" />
      <path className="xsanta__teeth" d="M19.6 38.8h8.8c-.9 1.7-2.5 2.2-4.4 2.2s-3.5-.5-4.4-2.2Z" fill="#fff" />
      {/* вуса */}
      <g className="xsanta__stache">
        <path d="M11.2 36.6c2.6-3.8 8-3.4 12.8-.8 4.8-2.6 10.2-3 12.8.8-.6 4.6-6 6-12.8 3.8-6.8 2.2-12.2.8-12.8-3.8Z" fill="url(#sBeard)" stroke="#bfc4d2" strokeWidth="0.5" />
        <path d="M14 37.4c3 1.6 6 1.6 9.2.6M34 37.4c-3 1.6-6 1.6-9.2.6M17 39.2c2.2.6 4 .4 6-.4M31 39.2c-2.2.6-4 .4-6-.4" fill="none" stroke="#c9cedb" strokeWidth="0.55" strokeLinecap="round" />
      </g>
      {/* шапка з хутряною опушкою */}
      <path d="M8.6 24C7.4 9.6 16.6 2 27 3c5.4.6 9.6 4 11.4 9.6l-4.6 1c-2.6-3.4-6.4-4.6-10.4-3.8C17 11 13.6 16 13.6 24Z" fill="url(#sHat)" />
      <path d="M12 12c4-4.4 10.4-5.8 15-3.8" fill="none" stroke="#f4776d" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
      <circle cx="41.4" cy="11.6" r="4.4" fill="url(#sFur)" stroke="#cfd2dc" strokeWidth="0.4" />
      <path d="M7.2 23.4c.4-3.2 4-5 8-5.4 6-.6 12-.6 17.4.2 4.4.6 7.4 2.4 7.6 5.2.2 2.6-2 3.8-4.2 3.2-3-.8-6.4-1.4-10.4-1.4s-8 .6-11 1.4c-3.4.8-7.6-.2-7.4-3.2Z" fill="url(#sFur)" stroke="#cfd2dc" strokeWidth="0.5" />
      <path d="M12 21.6c2-.8 4.6-1 6.6-.6M25 20.8c2.6-.2 5.4.2 7.4.8" fill="none" stroke="#dfe1ea" strokeWidth="0.7" strokeLinecap="round" />
    </svg>
  );
};

const Holiday = () => (
  <div className="holiday" aria-hidden="true">
    <div className="holiday__santa"><Santa /></div>
    <div className="holiday__tree"><Tree /></div>
  </div>
);

export default Holiday;
