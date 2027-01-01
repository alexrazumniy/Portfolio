import DoorLink from "./fun/DoorLink";
import { ROOMS, isInRoom } from "../helpers/rooms";
import { useContext, useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { createPortal } from "react-dom";
import { ThemeContext, palettes } from "./context/ThemeProvider.jsx";
import { playClick, playLightClick, isSoundOn, setSoundOn } from "./utils/sound.jsx";
import BtnDarkMode from "./BtnDarkMode";

const LANGS = [
  { id: "ua", code: "UA" },
  { id: "en", code: "EN" },
  { id: "ru", code: "RU" },
];
const UI = {
  ua: { lang: "Мова", look: "Вигляд", color: "Колір сайту" },
  en: { lang: "Language", look: "Appearance", color: "Site colour" },
  ru: { lang: "Язык", look: "Вид", color: "Цвет сайта" },
};

const LINKS = [
  { to: "/", label: "Home", icon: "🏠" },
  { to: "/about_me", label: "About me", icon: "🙂" },
  { to: "/eco_projects", label: "Eco projects", icon: "🗺️" },
  { to: "/contact_me", label: "Contact me", icon: "✉️" },
];

// Телефон: кнопка-бургер у шапці і шторка з усім меню й налаштуваннями
const MobileMenu = () => {
  const { t, currentTheme, changeTheme, changeLanguage, language } = useContext(ThemeContext);
  const lang = (language || "ua").slice(0, 2);
  const ui = UI[lang] || UI.ua;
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
    if (open) playClick(); else playLightClick();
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
          <div className="drawer__group">
            <span className="drawer__caption">{ui.lang}</span>
            <div className="drawer__seg" role="group" aria-label={ui.lang}>
              {LANGS.map((l) => (
                <button
                  type="button"
                  key={l.id}
                  tabIndex={open ? 0 : -1}
                  aria-pressed={lang === l.id}
                  className={lang === l.id ? "is-current" : ""}
                  onClick={() => { playClick(); if (lang !== l.id) changeLanguage(l.id); }}
                >
                  {l.code}
                </button>
              ))}
            </div>
          </div>

          <div className="drawer__group">
            <span className="drawer__caption">{ui.look}</span>
            <div className="drawer__row">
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
          </div>

          <div className="drawer__group">
            <span className="drawer__caption">{ui.color}</span>
            <div className="drawer__palette" role="group" aria-label={t("Color theme")}>
              {palettes.map((p) => (
                <button
                  type="button"
                  key={p.id}
                  tabIndex={open ? 0 : -1}
                  aria-label={t(p.label)}
                  aria-pressed={currentTheme === p.id}
                  title={t(p.label)}
                  className={`drawer__swatch${currentTheme === p.id ? " is-current" : ""}`}
                  style={{ "--c1": p.colors[0], "--c2": p.colors[1] }}
                  onClick={() => {
                    playClick();
                    changeTheme(p.id);
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="drawer__doors">
          {["it", "games"].filter((id) => !isInRoom(id, pathname)).map((id) => {
            const room = ROOMS[id];
            return (
              <DoorLink key={id} to={room.to} uid={`m-${id}`} label={room.sign[lang] || room.sign.ua} className="drawer__past" title={room.enter[lang] || room.enter.ua}>
                <span>{room.name[lang] || room.name.ua}</span>
              </DoorLink>
            );
          })}
        </div>
      </aside>
        </>,
        document.body
      )}
    </>
  );
};

export default MobileMenu;
