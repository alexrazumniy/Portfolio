import { useContext, useEffect, useRef, useState } from "react";
import { ThemeContext, palettes } from "./context/ThemeProvider";
import { playHover, playClick } from "./utils/sound.jsx";
import color_switcher from "../assets/icons/color_switcher.svg";

// Палітра колірних тем: кнопка в боковому меню, зразки висуваються вліво
const ToggleColorTheme = () => {
  const { currentTheme, changeTheme, t } = useContext(ThemeContext);
  const [isMenuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setMenuOpen(false);
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  return (
    <div ref={menuRef} className="palette">
      <button
        type="button"
        className={`side_menu__btn ${isMenuOpen ? "is-active" : ""}`}
        onMouseEnter={playHover}
        onClick={() => {
          playClick();
          setMenuOpen((open) => !open);
        }}
        aria-expanded={isMenuOpen}
      >
        <img className="side_menu__icon palette__icon" src={color_switcher} alt="" />
        {!isMenuOpen && <span className="side_menu__label">{t("Color theme")}</span>}
      </button>

      <div className={`palette__menu ${isMenuOpen ? "is-open" : ""}`}>
        {palettes.map((p) => (
          <button
            type="button"
            key={p.id}
            title={t(p.label)}
            aria-label={t(p.label)}
            className={`palette__swatch ${currentTheme === p.id ? "is-current" : ""}`}
            style={{ background: `linear-gradient(135deg, ${p.colors[0]} 50%, ${p.colors[1]} 50%)` }}
            onMouseEnter={playHover}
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
