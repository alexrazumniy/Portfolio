import { useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ThemeContext } from "../context/ThemeProvider";

// Вітання на сторінці «Про себе»: через 3 с після входу два рядки тексту
// проявляються зліва направо, по одній літері (уся анімація ≈2,5 с). Без картки-фону.
const TEXT = {
  ua: ["Радий, що ти завітав на сайт.", "Влаштовуйся зручно 🌿"],
  ru: ["Рад, что ты заглянул на сайт.", "Располагайся поудобнее 🌿"],
  en: ["Glad you stopped by.", "Make yourself at home 🌿"],
};
const TOTAL = 2.5; // секунд на обидва рядки

const Greeting = () => {
  const { language } = useContext(ThemeContext);
  const { pathname } = useLocation();
  const onAbout = pathname === "/about_me";
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(false);
    if (!onAbout) return;
    const t = setTimeout(() => setShow(true), 3000);
    return () => clearTimeout(t);
  }, [onAbout, language]);

  if (!onAbout || !show) return null;
  const lines = TEXT[language] || TEXT.ua;
  const chars = lines.map((l) => Array.from(l));
  const step = TOTAL / chars.reduce((n, c) => n + c.length, 0);
  let k = 0;
  return (
    <aside className="greet2" role="status" aria-label={lines.join(" ")}>
      {chars.map((line, li) => (
        <span key={li} className="greet2__line" aria-hidden="true">
          {line.map((ch, ci) => (
            <span key={ci} className="greet2__ch" style={{ animationDelay: `${(k++ * step).toFixed(3)}s` }}>
              {ch === " " ? " " : ch}
            </span>
          ))}
        </span>
      ))}
    </aside>
  );
};

export default Greeting;
