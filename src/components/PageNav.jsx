import { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { ThemeContext } from "./context/ThemeProvider.jsx";
import { playClick, playTouch, playSoftClick } from "./utils/sound.jsx";

// Стрілки «назад / вперед» між сторінками — у порядку пунктів головного меню
const PAGES = [
  { to: "/", label: "Home" },
  { to: "/eco_projects", label: "Eco projects" },
  { to: "/services", label: "Services" },
  { to: "/about_me", label: "About me" },
  { to: "/portfolio", label: "Projects" },
  { to: "/contact_me", label: "Contact me" },
];

const Arrow = ({ dir }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {dir === "prev" ? <path d="M14.5 6l-6 6 6 6" /> : <path d="M9.5 6l6 6-6 6" />}
  </svg>
);

const PageNav = () => {
  const { t } = useContext(ThemeContext);
  const { pathname } = useLocation();
  const i = PAGES.findIndex((p) => p.to === pathname);
  if (i < 0) return null; // напр., сторінка окремого проєкту
  const prev = PAGES[i - 1];
  const next = PAGES[i + 1];

  return (
    <nav className="page-nav" aria-label="Pages">
      {/* телефон: маленькі стрілки по боках екрана, завжди під рукою */}
      <div className="page-nav__dock">
        {prev && <Link to={prev.to} className="page-nav__fab page-nav__fab--prev" onClick={playClick} aria-label={t(prev.label)}><Arrow dir="prev" /></Link>}
        {next && <Link to={next.to} className="page-nav__fab page-nav__fab--next" onClick={playClick} aria-label={t(next.label)}><Arrow dir="next" /></Link>}
      </div>
      {prev && (
        <Link to={prev.to} className="page-nav__btn page-nav__btn--prev" onMouseEnter={playTouch} onPointerDown={() => playSoftClick(true)} aria-label={t(prev.label)}>
          <Arrow dir="prev" />
          <span className="page-nav__label">{t(prev.label)}</span>
        </Link>
      )}
      {next && (
        <Link to={next.to} className="page-nav__btn page-nav__btn--next" onMouseEnter={playTouch} onPointerDown={() => playSoftClick(true)} aria-label={t(next.label)}>
          <span className="page-nav__label">{t(next.label)}</span>
          <Arrow dir="next" />
        </Link>
      )}
    </nav>
  );
};

export default PageNav;
