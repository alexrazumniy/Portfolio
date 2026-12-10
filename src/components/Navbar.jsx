import { NavLink } from "react-router-dom";
import { useContext, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { ThemeContext } from "./context/ThemeProvider.jsx";
import { playHover, playClick } from "./utils/sound.jsx";
import BtnDarkMode from "./BtnDarkMode";
import ToggleColorTheme from "./ThemeToggler.jsx";
import ToggleLang from "./LangToggler.jsx";
import MobileMenu from "./MobileMenu.jsx";
import Holiday from "./fun/Holiday.jsx";

const Navbar = () => {
  const { currentTheme, t } = useContext(ThemeContext);
  const activeLink = "nav-list__link nav-list__link--active";
  const normalLink = "nav-list__link";

  // Плаваюче підкреслення, що плавно переїжджає до активного пункту
  const listRef = useRef(null);
  const { pathname } = useLocation();
  const [indicator, setIndicator] = useState({ left: 0, width: 0, opacity: 0 });

  useEffect(() => {
    const update = () => {
      const active = listRef.current?.querySelector("a.nav-list__link--active");
      if (!active) return setIndicator((i) => ({ ...i, opacity: 0 }));
      const listBox = listRef.current.getBoundingClientRect();
      const box = active.getBoundingClientRect();
      setIndicator({ left: box.left - listBox.left, width: box.width, opacity: 1 });
    };
    const id = requestAnimationFrame(update);
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", update);
    };
  }, [pathname, t]);

  // при прокрутці шапка трохи підіймається й стає вужчою (кнопки лишаються на місці й доступні)
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const on = () => setCompact(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <nav className={`nav${compact ? " nav--compact" : ""}`}>
      <Holiday />
      <NavLink to="/" end className="nav_brand" onClick={playClick}>
        <span className="nav_brand__mark">🌿</span>
        <span className="nav_brand__text">
          <b>{t("Alex Rozumniy")}</b>
          <small>{t("Nav brand role")}</small>
        </span>
      </NavLink>

      <ul className="nav-list" ref={listRef}>
        <span className="nav-list__indicator" style={{ transform: `translateX(${indicator.left}px)`, width: indicator.width, opacity: indicator.opacity }} />
        <li className={`nav-list__link nav-list__link-${currentTheme}`}>
          <NavLink
            to="/"
            end
            onMouseEnter={() => playHover(0)}
            onClick={playClick}
            className={({ isActive }) =>
              isActive ? activeLink : normalLink
            }
          >
            {t("Home")}
          </NavLink>
        </li>

        <li className={`nav-list__link nav-list__link-${currentTheme}`}>
          <NavLink
            to="/eco_projects"
            onMouseEnter={() => playHover(1)}
            onClick={playClick}
            className={({ isActive }) =>
              isActive ? activeLink : normalLink
            }
          >
            {t("Eco projects")}
          </NavLink>
        </li>
        <li className={`nav-list__link nav-list__link-${currentTheme}`}>
          <NavLink
            to="/services"
            onMouseEnter={() => playHover(2)}
            onClick={playClick}
            className={({ isActive }) =>
              isActive ? activeLink : normalLink
            }
          >
            {t("Services")}
          </NavLink>
        </li>
        <li className={`nav-list__link nav-list__link-${currentTheme}`}>
          <NavLink
            to="/about_me"
            onMouseEnter={() => playHover(3)}
            onClick={playClick}
            className={({ isActive }) =>
              isActive ? activeLink : normalLink
            }
          >
            {t("About me")}
          </NavLink>
        </li>
        <li className={`nav-list__link nav-list__link-${currentTheme}`}>
          <NavLink
            to="/portfolio"
            onMouseEnter={() => playHover(4)}
            onClick={playClick}
            className={({ isActive }) =>
              isActive ? activeLink : normalLink
            }
          >
            {t("Projects")}
          </NavLink>
        </li>
        <li className={`nav-list__link nav-list__link-${currentTheme}`}>
          <NavLink
            to="/contact_me"
            onMouseEnter={() => playHover(5)}
            onClick={playClick}
            className={({ isActive }) =>
              isActive ? activeLink : normalLink
            }
          >
            {t("Contact me")}
          </NavLink>
        </li>
      </ul>
      <div className="toggle_buttons">
        <ToggleLang />
        {/* <ToggleColorTheme /> */}
        <BtnDarkMode />
      </div>
      <MobileMenu />
    </nav>
  );
};

export default Navbar;
