import { useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ThemeContext } from "../context/ThemeProvider";
import { playBubble } from "../utils/sound";

// Вітальна записка: на сторінці «Про себе», якщо відвідувач пробув там понад 2 с,
// у лівому верхньому куті випадає віконце. Один раз за візит. Текст — у TEXT нижче.
const TEXT = {
  ua: ["Привіт, дорогий друже!", "Радий, що ти завітав на сайт. Влаштовуйся зручно 🌿"],
  ru: ["Привет, дорогой друг!", "Рад, что ты заглянул на сайт. Располагайся 🌿"],
  en: ["Hello, dear friend!", "Glad you stopped by. Make yourself at home 🌿"],
};
const KEY = "greetingShown";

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
    if (sessionStorage.getItem(KEY)) return;
    const a = setTimeout(() => {
      sessionStorage.setItem(KEY, "1");
      setState("in");
    }, 2000);
    return () => clearTimeout(a);
  }, [onAbout]);

  if (state === "hidden") return null;
  const [title, text] = TEXT[language] || TEXT.ua;
  return (
    <aside className={`greeting greeting--${state}`} role="status" onAnimationEnd={() => state === "out" && setState("hidden")}>
      <span className="greeting__wave" aria-hidden="true">👋</span>
      <div>
        <b>{title}</b>
        <p>{text}</p>
      </div>
      <button type="button" className="greeting__x" aria-label="×" onClick={() => { playBubble(); setState("out"); }}>×</button>
    </aside>
  );
};

export default Greeting;
