import { useContext, useEffect, useRef, useState } from "react";
import { ThemeContext, palettes } from "./context/ThemeProvider";
import { playBubble, playLightClick } from "./utils/sound.jsx";

// Значок: округла палітра художника з фарбами
const PANS = [["#e8453c", 9, 9], ["#f5b82e", 15.5, 6.2], ["#5bb85a", 22, 7.6], ["#3a86d4", 7.4, 15.6], ["#8a5cc7", 25.4, 13]];
const WatercolorBox = ({ accent }) => (
  <svg className="palette__box" viewBox="0 0 32 28" width="30" height="26" aria-hidden="true">
    <path d="M16 2C8.3 2 2 7.6 2 14.2 2 20.6 7 26 13 26c2 0 3.1-1.2 3.1-2.7 0-1.4-1.1-2-1.1-3.4 0-1.7 1.4-2.7 3.1-2.7h3.6C26.8 17.2 30 14.1 30 10.4 30 5.6 23.8 2 16 2Z" fill="#fffdf6" stroke={accent} strokeWidth="1.6" />
    {PANS.map(([c, x, y]) => <circle key={c} cx={x} cy={y} r="2.6" fill={c} />)}
    <circle cx="21.4" cy="20.6" r="0" />
  </svg>
);

// Рука з пензлем: з'являється біля палітри при наведенні й «макає» пензель у фарбу
const BrushHand = ({ color }) => (
  <svg className="palette__hand" viewBox="0 0 64 48" aria-hidden="true">
    <defs>
      <linearGradient id="brushLacquer" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#3b1d12" /><stop offset="0.55" stopColor="#7a3a22" /><stop offset="1" stopColor="#4a2316" />
      </linearGradient>
      <linearGradient id="brushMetal" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#8d949d" /><stop offset="0.45" stopColor="#f2f4f7" /><stop offset="1" stopColor="#80878f" />
      </linearGradient>
    </defs>
    <g className="palette__brush">
      {/* тонка лакована ручка, що звужується до кінця */}
      <path d="M23 34.2 52.6 7.4l2 2.2-28.6 28Z" fill="url(#brushLacquer)" />
      <path d="M26 33 51 10.4" stroke="#d9a07a" strokeWidth="0.5" strokeLinecap="round" opacity="0.7" />
      {/* металева обойма з двома рисками */}
      <path d="M18.6 39.6 24.4 34.4l2.4 2.6-5.6 5.4Z" fill="url(#brushMetal)" stroke="#6a7078" strokeWidth="0.35" />
      <path d="M21.2 37.4l2.4 2.6M23 35.8l2.2 2.4" stroke="#6a7078" strokeWidth="0.3" opacity="0.8" />
      {/* ворс із фарбою: гострий кінчик */}
      <path d="M12.6 46.6c1.2-3 2.8-5.2 6.2-6.9l2.3 2.5c-1.7 2.9-4.6 4.3-8.5 4.4Z" fill={color} stroke="rgba(40,25,10,0.45)" strokeWidth="0.4" strokeLinejoin="round" />
      <path d="M14.4 44.4c1.1-1.7 2.2-2.8 3.8-3.6" stroke="#fff" strokeWidth="0.5" strokeLinecap="round" opacity="0.55" />
    </g>
    {/* манжета, кисть і два пальці, що тримають ручку «пером» */}
    <path d="M60.5 6.5 66 8.4 63.6 31.4 57.6 29.6Z" fill="var(--t-title, #4f8a3a)" />
    <path d="M58.2 7.8c-3-1.8-6-.6-7.4 2.4l1.8 15.2c3.6 3.6 8.2 4.6 11.2 3L62 10Z" fill="#f2c9a5" stroke="#b8865f" strokeWidth="0.7" strokeLinejoin="round" />
    <path d="M52.6 11.6C48.4 12 45.4 14.6 43.6 19" stroke="#b8865f" strokeWidth="4.3" strokeLinecap="round" fill="none" />
    <path d="M52.6 11.6C48.4 12 45.4 14.6 43.6 19" stroke="#f2c9a5" strokeWidth="3" strokeLinecap="round" fill="none" />
    <path d="M55 20.6c-4.2 1.8-8.2 1.4-11.2-1.6" stroke="#b8865f" strokeWidth="4.3" strokeLinecap="round" fill="none" />
    <path d="M55 20.6c-4.2 1.8-8.2 1.4-11.2-1.6" stroke="#f2c9a5" strokeWidth="3" strokeLinecap="round" fill="none" />
    <path d="M44.2 17.8l.8-1" stroke="#fff3e6" strokeWidth="0.8" strokeLinecap="round" opacity="0.7" />
  </svg>
);

// Палітра колірних тем: та сама «таблетка», що й інші кнопки меню.
// Значок показує кольори поточної теми, зразки висуваються з кнопки.
const ToggleColorTheme = () => {
  const { currentTheme, changeTheme, t } = useContext(ThemeContext);
  const [isOpen, setOpen] = useState(false);
  const ref = useRef(null);
  const current = palettes.find((p) => p.id === currentTheme) || palettes[0];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  // кожен кружечок — один колір теми, на яку перемикаєшся
  const swatchStyle = (p) => ({ background: p.colors[0] });

  return (
    <div
      ref={ref}
      className={`side_menu__btn palette ${isOpen ? "is-open" : ""}`}
      onMouseLeave={playBubble}
      onClick={(e) => {
        // вся плашка «Колірна тема» відкриває вибір (кружечки мають власний клік)
        if (e.target.closest(".palette__swatch") || e.target.closest(".palette__trigger")) return;
        if (!isOpen) playLightClick();
        setOpen((open) => !open);
      }}
    >
      <button
        type="button"
        className="palette__trigger"
        aria-expanded={isOpen}
        aria-label={t("Color theme")}
        onClick={() => {
          if (!isOpen) playLightClick();
          setOpen((open) => !open);
        }}
      >
        <WatercolorBox accent={current.colors[0]} />
      </button>
      <BrushHand color={current.colors[0]} />
      <i className="palette__stroke" style={{ background: current.colors[0] }} aria-hidden="true" />
      {[0, 1, 2, 3, 4].map((k) => <i key={k} className={`palette__drop palette__drop--${k}`} style={{ background: current.colors[0] }} aria-hidden="true" />)}

      {!isOpen && <span className="side_menu__label">{t("Color theme")}</span>}

      <div className="palette__swatches" aria-hidden={!isOpen}>
        {palettes.map((p) => (
          <button
            type="button"
            key={p.id}
            title={t(p.label)}
            aria-label={t(p.label)}
            tabIndex={isOpen ? 0 : -1}
            className={`palette__swatch ${currentTheme === p.id ? "is-current" : ""}`}
            style={swatchStyle(p)}
            onClick={() => {
              
              changeTheme(p.id);
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default ToggleColorTheme;
