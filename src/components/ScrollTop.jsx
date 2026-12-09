import { useContext, useEffect, useState } from "react";
import { ThemeContext } from "./context/ThemeProvider.jsx";
import { playClick } from "./utils/sound.jsx";

// Кнопка «вгору»: з'являється після прокрутки, плавно повертає на початок сторінки
const LABEL = { ua: "Вгору", en: "Back to top", ru: "Наверх" };

const ScrollTop = () => {
  const { language } = useContext(ThemeContext);
  const [show, setShow] = useState(false);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setShow(window.scrollY > window.innerHeight * 0.6));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);

  const label = LABEL[(language || "ua").slice(0, 2)] || LABEL.ua;
  return (
    <button
      type="button"
      className={`to-top${show ? " is-shown" : ""}`}
      aria-label={label}
      title={label}
      tabIndex={show ? 0 : -1}
      onClick={() => {
        playClick();
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      }}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5" />
        <path d="M5 12l7-7 7 7" />
      </svg>
    </button>
  );
};

export default ScrollTop;
