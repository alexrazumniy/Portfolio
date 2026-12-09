import { NavLink } from "react-router-dom";
import { useContext, useState } from "react";
import { ThemeContext } from "./context/ThemeProvider.jsx";
import ToggleColorTheme from "./ThemeToggler.jsx";
import { playHover, playClick, isSoundOn, setSoundOn } from "./utils/sound.jsx";

import portfolio from "./../assets/icons/Portfolio.svg";
import earth from "./../assets/icons/earth_globe.svg";

const links = [
  { to: "/eco_projects", label: "Eco projects", icon: earth },
  { to: "/portfolio", label: "Projects", icon: portfolio },
];

const Sidebar = () => {
  const { t } = useContext(ThemeContext);
  const [soundOn, setSound] = useState(isSoundOn());

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSound(next);
    if (next) playClick();
  };


  return (
    <nav className="side_menu" aria-label="Швидке меню">
      {links.map(({ to, label, icon }, i) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) => `side_menu__btn ${isActive ? "is-active" : ""}`}
          onMouseEnter={() => playHover(i)}
          onClick={playClick}
        >
          <img src={icon} alt="" className="side_menu__icon" />
          <span className="side_menu__label">{t(label)}</span>
        </NavLink>
      ))}


      <span className="side_menu__divider" />

      <button type="button" className="side_menu__btn" onMouseEnter={() => playHover(7)} onClick={toggleSound} aria-pressed={soundOn}>
        <span className="side_menu__emoji" aria-hidden="true">{soundOn ? "🔊" : "🔇"}</span>
        <span className="side_menu__label">{t(soundOn ? "Sound on" : "Sound off")}</span>
      </button>

      <ToggleColorTheme />
    </nav>
  );
};

export default Sidebar;
