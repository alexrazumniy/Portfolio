import { useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ThemeContext } from "../context/ThemeProvider";
import { playBubble } from "../utils/sound";

// Вітальна записка: на сторінці «Про себе», якщо відвідувач пробув там понад 2 с,
// у правому верхньому куті випадає віконце — щоразу при вході на сторінку. Текст — у TEXT нижче.
const TEXT = {
  ua: ["Привіт, дорогий друже!", "Радий, що ти завітав на сайт. Влаштовуйся зручно 🌿"],
  ru: ["Привет, дорогой друг!", "Рад, что ты заглянул на сайт. Располагайся 🌿"],
  en: ["Hello, dear friend!", "Glad you stopped by. Make yourself at home 🌿"],
};

const Greeting = () => {
  const { language } = useContext(ThemeContext);
  const [state, setState] = useState("hidden"); // hidden → in → out

  const { pathname } = useLocation();
  const onAbout = pathname === "/about_me";

  useEffect(() => {
    if (!onAbout) {
      setState((st) => (st === "in" ? "out" : st));
      return;
    }
    // з'являється щоразу, коли заходять на «Про себе» (і зникає, коли виходять)
    const a = setTimeout(() => setState("in"), 2000);
    return () => clearTimeout(a);
  }, [onAbout]);

  if (state === "hidden") return null;
  const [title, text] = TEXT[language] || TEXT.ua;
  return (
    <aside className={`greeting greeting--${state}`} role="status" onAnimationEnd={() => state === "out" && setState("hidden")}>
      <svg className="greeting__hand" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M9 17V8.6a2 2 0 0 1 4 0V15V5.6a2 2 0 0 1 4 0V15V7a2 2 0 0 1 4 0v8.4V10.4a2 2 0 0 1 4 0v10.8c0 5-3.6 8.8-8.6 8.8h-1.2c-2.8 0-4.8-1.2-6.4-3.4l-4.2-6.3a2 2 0 0 1 3.2-2.4Z" />
      </svg>
      <div>
        <b>{title}</b>
        <p>{text}</p>
      </div>
      <button type="button" className="greeting__x" aria-label="×" onClick={() => { playBubble(); setState("out"); }}>×</button>
    </aside>
  );
};

export default Greeting;
