import { useContext, useEffect, useRef, useState } from "react";
import { ThemeContext, palettes } from "./context/ThemeProvider";
import { playHover, playClick } from "./utils/sound.jsx";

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

  const swatchStyle = (p) => ({
    background: `linear-gradient(135deg, ${p.colors[0]} 50%, ${p.colors[1]} 50%)`,
  });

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
        <span className="palette__current" style={swatchStyle(current)} />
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
