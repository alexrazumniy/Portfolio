import { useContext, useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { createPortal } from "react-dom";
import { ThemeContext, palettes } from "./context/ThemeProvider.jsx";
import { playClick, isSoundOn, setSoundOn } from "./utils/sound.jsx";
import BtnDarkMode from "./BtnDarkMode";
import ToggleLang from "./LangToggler.jsx";

const LINKS = [
  { to: "/", label: "Home", icon: "🏠" },
  { to: "/eco_projects", label: "Eco projects", icon: "🗺️" },
  { to: "/services", label: "Services", icon: "🚪" },
  { to: "/about_me", label: "About me", icon: "🙂" },
  { to: "/portfolio", label: "Projects", icon: "💼" },
  { to: "/contact_me", label: "Contact me", icon: "✉️" },
];

// Телефон: кнопка-бургер у шапці і шторка з усім меню й налаштуваннями
const MobileMenu = () => {
  const { t, currentTheme, changeTheme } = useContext(ThemeContext);
  const [open, setOpen] = useState(false);
  const [sound, setSound] = useState(isSoundOn());
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const toggle = () => {
    playClick();
    setOpen((o) => !o);
  };

  return (
    <>
      <button
        type="button"
        className={`burger${open ? " is-open" : ""}`}
        onClick={toggle}
        aria-label={t("Menu")}
        aria-expanded={open}
        aria-controls="mobile-drawer"
      >
        <span />
        <span />
        <span />
      </button>

      {createPortal(
        <>
      <div className={`drawer_overlay${open ? " is-open" : ""}`} onClick={() => setOpen(false)} />

      <aside id="mobile-drawer" className={`drawer${open ? " is-open" : ""}`} aria-hidden={!open}>
        <nav className="drawer__nav">
          {LINKS.map(({ to, label, icon }, i) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              tabIndex={open ? 0 : -1}
              className={({ isActive }) => `drawer__link${isActive ? " is-active" : ""}`}
              style={{ transitionDelay: open ? `${0.05 + i * 0.04}s` : "0s" }}
              onClick={playClick}
            >
              <span className="drawer__icon" aria-hidden="true">{icon}</span>
              {t(label)}
            </NavLink>
          ))}
        </nav>

        <div className="drawer__settings">
          <div className="drawer__row">
            <ToggleLang />
            <BtnDarkMode />
            <button
              type="button"
              className="drawer__sound"
              tabIndex={open ? 0 : -1}
              aria-pressed={sound}
              aria-label={t(sound ? "Sound on" : "Sound off")}
              onClick={() => {
                const next = !sound;
                setSoundOn(next);
                setSound(next);
                if (next) playClick();
              }}
            >
              {sound ? "🔊" : "🔇"}
            </button>
          </div>

          <div className="drawer__palette" role="group" aria-label={t("Color theme")}>
            {palettes.map((p) => (
              <button
                type="button"
                key={p.id}
                tabIndex={open ? 0 : -1}
                aria-label={t(p.label)}
                title={t(p.label)}
                className={`palette__swatch${currentTheme === p.id ? " is-current" : ""}`}
                style={{ background: p.colors[0] }}
                onClick={() => {
                  playClick();
                  changeTheme(p.id);
                }}
              />
            ))}
          </div>
        </div>
      </aside>
        </>,
        document.body
      )}
    </>
  );
};

export default MobileMenu;
