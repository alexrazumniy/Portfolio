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
      <path d="M54 6 21 37" stroke="#7d5126" strokeWidth="4.2" strokeLinecap="round" />
      <path d="M54 6 21 37" stroke="#b98348" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M24 34.4l-3.6 3.4" stroke="#aeb2b9" strokeWidth="5" strokeLinecap="round" />
      <path d="M20.5 37.5C17.5 40 15.5 42.5 13.5 46C18 45.2 21.5 43 24 39.6Z" fill={color} stroke="#5a4630" strokeWidth="0.6" />
    </g>
    {/* рукав і долоня */}
    <path d="M64 24l-9-2.5-1.5 19 10.5 2.5Z" fill="var(--t-title, #4f8a3a)" />
    <path d="M56 21C50 16 45 19 44 25L44 35C46 41 52 43.5 56 40Z" fill="#f2c9a5" stroke="#b8865f" strokeWidth="0.9" strokeLinejoin="round" />
    {/* середній і підмізинний пальці підгорнуті під держак */}
    <path d="M45 37L38.5 32.5" stroke="#b8865f" strokeWidth="6.2" strokeLinecap="round" />
    <path d="M45 37L38.5 32.5" stroke="#f2c9a5" strokeWidth="4.6" strokeLinecap="round" />
    {/* великий палець знизу й вказівний зверху — защипують держак, як ручку */}
    <path d="M46 32L36.5 27.2" stroke="#b8865f" strokeWidth="6.4" strokeLinecap="round" />
    <path d="M46 32L36.5 27.2" stroke="#f2c9a5" strokeWidth="4.8" strokeLinecap="round" />
    <path d="M46 24.5L35 22.6" stroke="#b8865f" strokeWidth="6" strokeLinecap="round" />
    <path d="M46 24.5L35 22.6" stroke="#f2c9a5" strokeWidth="4.4" strokeLinecap="round" />
    <path d="M32.6 22.2l1.6.4" stroke="#fff3e6" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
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
