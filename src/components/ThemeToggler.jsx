import { useContext, useEffect, useRef, useState } from "react";
import { ThemeContext, palettes } from "./context/ThemeProvider";
import { playHover, playClick } from "./utils/sound.jsx";

// Значок: планшетка акварельних фарб із шістьма кюветами
const PANS = ["#e8453c", "#f5b82e", "#f2e14c", "#5bb85a", "#3a86d4", "#8a5cc7"];
const WatercolorBox = ({ accent }) => (
  <svg className="palette__box" viewBox="0 0 28 20" width="26" height="19" aria-hidden="true">
    <rect x="0.75" y="0.75" width="26.5" height="18.5" rx="3.5" fill="#fffdf6" stroke={accent} strokeWidth="1.5" />
    {PANS.map((c, i) => (
      <rect key={c} x={3 + (i % 3) * 7.6} y={i < 3 ? 3.2 : 10.8} width="6" height="5.8" rx="1.6" fill={c} />
    ))}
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
    <div ref={ref} className={`side_menu__btn palette ${isOpen ? "is-open" : ""}`} onMouseEnter={() => playHover(8)}>
      <button
        type="button"
        className="palette__trigger"
        aria-expanded={isOpen}
        aria-label={t("Color theme")}
        onClick={() => {
          playClick();
          setOpen((open) => !open);
        }}
      >
        <WatercolorBox accent={current.colors[0]} />
      </button>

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
            onMouseEnter={() => playHover(palettes.indexOf(p))}
            onClick={() => {
              playClick();
              changeTheme(p.id);
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default ToggleColorTheme;
