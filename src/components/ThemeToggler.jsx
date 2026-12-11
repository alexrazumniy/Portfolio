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
    {/* пензель: держак, обойма, ворс з фарбою */}
    <g className="palette__brush">
      <path d="M58 6 30 30" stroke="#9a6a3a" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M58 6 46 16.5" stroke="#c88a4a" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
      <path d="M31.5 28.5l-4.5 4" stroke="#b9bcc2" strokeWidth="4.2" strokeLinecap="round" />
      <path d="M27.5 32 C24 35 22 38 20 42 C24 41 27.5 39 30 35.5 Z" fill={color} stroke="#5a4630" strokeWidth="0.6" />
    </g>
    {/* кисть руки, що тримає пензель */}
    <path d="M60 30c-3-3-6-4-9-3.5l-7-4.5c-1.5-1-3.3.8-2 2.4l3.8 3.4-6.3-.8c-1.8-.2-2.3 2-.6 2.7l6 1.6-5.5 1.2c-1.7.4-1.3 2.6.4 2.6l6-.2-4 2.2c-1.4.8-.5 2.8 1 2.3l6.2-2.2c3.6 1.2 7.4.6 11-1.6Z" fill="#f2c9a5" stroke="#b8865f" strokeWidth="0.9" strokeLinejoin="round" />
    <path d="M64 28.5l-4 1.2v8.6l4 .6Z" fill="var(--t-title, #4f8a3a)" />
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
    <div ref={ref} className={`side_menu__btn palette ${isOpen ? "is-open" : ""}`} onMouseLeave={playBubble}>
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
