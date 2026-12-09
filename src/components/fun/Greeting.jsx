import { useContext, useEffect, useState } from "react";
import { ThemeContext } from "../context/ThemeProvider";
import { playBubble } from "../utils/sound";

// Вітальна записка збоку: з'являється один раз за візит, сама ховається
const TEXT = {
  ua: ["Привіт, дорогий друже!", "Радий, що ти завітав на сайт. Влаштовуйся зручно 🌿"],
  ru: ["Привет, дорогой друг!", "Рад, что ты заглянул на сайт. Располагайся 🌿"],
  en: ["Hello, dear friend!", "Glad you stopped by. Make yourself at home 🌿"],
};
const KEY = "greetingShown";

const Greeting = () => {
  const { language } = useContext(ThemeContext);
  const [state, setState] = useState("hidden"); // hidden → in → out

  useEffect(() => {
    if (sessionStorage.getItem(KEY)) return;
    sessionStorage.setItem(KEY, "1");
    const a = setTimeout(() => setState("in"), 1400);
    const b = setTimeout(() => setState("out"), 11000);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);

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
