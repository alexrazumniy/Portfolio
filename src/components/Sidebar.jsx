import { NavLink } from "react-router-dom";
import { useContext, useState } from "react";
import { ThemeContext } from "./context/ThemeProvider.jsx";
import ToggleColorTheme from "./ThemeToggler.jsx";
import { playBubble, isSoundOn, setSoundOn } from "./utils/sound.jsx";


// Земна куля: материки їдуть по колу всередині кола — при наведенні куля «крутиться»
const Globe = () => (
  <svg className="side_menu__icon side_globe" viewBox="0 0 32 32" aria-hidden="true">
    <defs>
      <clipPath id="sideGlobeClip"><circle cx="16" cy="16" r="13" /></clipPath>
      <radialGradient id="sideGlobeSea" cx="38%" cy="32%" r="75%"><stop offset="0" stopColor="#8fd3ff" /><stop offset="1" stopColor="#2a7fc9" /></radialGradient>
      <radialGradient id="sideGlobeShade" cx="35%" cy="30%" r="80%"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#0b2a4a" stopOpacity="0.45" /></radialGradient>
    </defs>
    <circle cx="16" cy="16" r="13" fill="url(#sideGlobeSea)" />
    <g clipPath="url(#sideGlobeClip)">
      <g className="side_globe__land">
        {[0, 32].map((dx) => (
          <g key={dx} transform={`translate(${dx} 0)`} fill="#5cb85c" stroke="#3d8b3d" strokeWidth="0.5">
            <path d="M5 8c2-2 6-2 7 0s-1 3 1 5-1 5-3 4-2-3-4-3-3-2-1-6Z" />
            <path d="M14 19c2-1 4 0 4 2s-1 5-3 6-2-2-2-4 0-3 1-4Z" />
            <path d="M19 6c3-1 8 0 10 2s0 4-2 4-3 2-5 1-1-3-3-4 0-3 0-3Z" />
            <path d="M24 16c2 0 4 1 4 3s-2 2-3 1-2-3-1-4Z" />
          </g>
        ))}
      </g>
      <g fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="0.6">
        <ellipse cx="16" cy="16" rx="13" ry="5" />
        <path d="M3 16h26" />
      </g>
    </g>
    <circle cx="16" cy="16" r="13" fill="url(#sideGlobeShade)" />
    <circle cx="16" cy="16" r="13" fill="none" stroke="#1f5f99" strokeWidth="1" />
    <ellipse cx="11" cy="9.5" rx="3.2" ry="1.8" fill="#fff" opacity="0.45" transform="rotate(-30 11 9.5)" />
  </svg>
);

// Динамік із хвилями; коли звук вимкнено — велика мордашка «тсс» (палець біля губ) і маленький динамік
const Speaker = ({ on }) =>
  on ? (
    <svg className="side_menu__icon side_speaker is-on" viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id="sideSpk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--t-heading, #2f6b3a)" /><stop offset="1" stopColor="var(--t-title, #4f8a3a)" /></linearGradient>
      </defs>
      <path d="M4.5 12.5h4.2L15 7.3c.8-.6 1.9-.1 1.9.9v15.6c0 1-1.1 1.5-1.9.9l-6.3-5.2H4.5c-.8 0-1.5-.7-1.5-1.5v-4c0-.8.7-1.5 1.5-1.5Z" fill="url(#sideSpk)" />
      <circle cx="10.5" cy="16" r="1.6" fill="#fff" opacity="0.5" />
      <g fill="none" stroke="var(--t-title, #4f8a3a)" strokeWidth="2" strokeLinecap="round">
        <path className="side_speaker__w1" d="M20.5 12.5c1.6 2 1.6 5 0 7" />
        <path className="side_speaker__w2" d="M23.8 9.5c3.2 3.6 3.2 9.4 0 13" />
        <path className="side_speaker__w3" d="M27 6.8c4.6 5.2 4.6 13.2 0 18.4" />
      </g>
    </svg>
  ) : (
    <svg className="side_menu__icon side_speaker side_speaker--shh" viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <radialGradient id="shhFace" cx="40%" cy="35%" r="70%"><stop offset="0" stopColor="#ffe58a" /><stop offset="1" stopColor="#f5b52e" /></radialGradient>
      </defs>
      <g className="side_speaker__shh">
        <circle cx="16" cy="15" r="13" fill="url(#shhFace)" stroke="#c98a12" strokeWidth="0.9" />
        {/* підняті брови й примружені очі */}
        <path d="M8.6 9.4q2.2-1.6 4.4-.4M19 9q2.2-1.2 4.4.4" stroke="#7a4f0a" strokeWidth="1.1" fill="none" strokeLinecap="round" />
        <path d="M9.2 13q1.9-1.6 3.8 0M19 13q1.9-1.6 3.8 0" stroke="#5a3a06" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        {/* губи «трубочкою» */}
        <ellipse cx="16" cy="21" rx="2.6" ry="1.9" fill="#c0563a" />
        <ellipse cx="16" cy="20.6" rx="1.3" ry="0.8" fill="#8a2f1c" />
        {/* вказівний палець біля губ */}
        <path d="M14.3 26.8v-9.6a1.7 1.7 0 0 1 3.4 0v9.6Z" fill="#ffd2a8" stroke="#c48a5c" strokeWidth="0.8" />
        <path d="M14.6 18.4h2.8" stroke="#c48a5c" strokeWidth="0.6" />
        <path d="M11.6 31c0-2.6 1.4-4.6 4.4-4.6s4.4 2 4.4 4.6" fill="#ffd2a8" stroke="#c48a5c" strokeWidth="0.8" />
      </g>
      {/* маленький динамік-значок */}
      <g transform="translate(22 21) scale(0.42)">
        <circle cx="10" cy="16" r="12" fill="#fff" stroke="var(--t-title, #4f8a3a)" strokeWidth="2" />
        <path d="M4.5 12.5h3L12 9c.6-.4 1.3 0 1.3.6v12.8c0 .6-.7 1-1.3.6l-4.5-3.5h-3c-.6 0-1-.4-1-1v-5c0-.6.4-1 1-1Z" fill="var(--t-title, #4f8a3a)" />
        <path d="M15.5 13l5 6M20.5 13l-5 6" stroke="#d9534f" strokeWidth="2.2" strokeLinecap="round" />
      </g>
    </svg>
  );

const links = [
  { to: "/eco_projects", label: "Eco projects", icon: <Globe /> },
];

const Sidebar = () => {
  const { t } = useContext(ThemeContext);
  const [soundOn, setSound] = useState(isSoundOn());

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSound(next);
    if (next) playBubble();
  };


  return (
    <nav className="side_menu" aria-label="Швидке меню">
      {links.map(({ to, label, icon }, i) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) => `side_menu__btn ${isActive ? "is-active" : ""}`}
          onMouseLeave={playBubble}
        >
          {icon}
          <span className="side_menu__label">{t(label)}</span>
        </NavLink>
      ))}


      <button type="button" className="side_menu__btn" onMouseLeave={playBubble} onClick={toggleSound} aria-pressed={soundOn}>
        <Speaker on={soundOn} />
        <span className="side_menu__label">{t(soundOn ? "Sound on" : "Sound off")}</span>
      </button>

      <ToggleColorTheme />
    </nav>
  );
};

export default Sidebar;
