import { useContext, useEffect, useState } from "react";
import { ThemeContext } from "./context/ThemeProvider.jsx";
import { playClick } from "./utils/sound.jsx";

// Кнопка «вгору» в правому нижньому куті: кільце показує, скільки прокручено
const LABEL = { ua: "Вгору", en: "Back to top", ru: "Наверх" };
const R = 25;
const C = 2 * Math.PI * R;

const ScrollTop = () => {
  const { language } = useContext(ThemeContext);
  const [show, setShow] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    let last = window.scrollY;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        // телефон: поки гортають униз, плаваючі кнопки ховаються (polish.scss), угору — повертаються
        const y = window.scrollY;
        if (Math.abs(y - last) > 6) {
          document.body.classList.toggle("scroll-down", y > last && y > 120);
          last = y;
        }
        setShow(window.scrollY > window.innerHeight);
        setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); document.body.classList.remove("scroll-down"); };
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
      <svg className="to-top__ring" viewBox="0 0 56 56" aria-hidden="true">
        <circle cx="28" cy="28" r={R} className="to-top__track" />
        <circle cx="28" cy="28" r={R} className="to-top__bar" style={{ strokeDasharray: C, strokeDashoffset: C * (1 - progress) }} />
      </svg>
      <svg className="to-top__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 11.5l6-6 6 6" />
        <path d="M12 6v13" />
      </svg>
    </button>
  );
};

export default ScrollTop;
