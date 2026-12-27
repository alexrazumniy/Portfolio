import { useContext, useEffect, useRef } from "react";
import { Link, useNavigationType } from "react-router-dom";
import { ThemeContext } from "../context/ThemeProvider";
import { playDoorCreak, playTouch } from "../utils/sound.jsx";
import jar from "../../assets/lunch/closed.webp";

// Вхід до судка (#/obid) поруч з іграми. Назва не видає відгадку.
const TEXT = {
  ua: ["Судок, який не здається", "Спробувати відкрити"],
  ru: ["Судок, который не сдаётся", "Попробовать открыть"],
  en: ["The lunch box that won’t give in", "Try to open it"],
};

let entered = false; // зайшли до судка звідси: після «Вийти» повертаємось на це саме місце

const LunchEntry = () => {
  const host = useRef(null);
  const navigation = useNavigationType();
  useEffect(() => {
    if (entered && navigation === "POP") host.current.scrollIntoView({ block: "center", behavior: "instant" });
    entered = false;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- лише під час появи сторінки

  const { language } = useContext(ThemeContext);
  const [title, action] = TEXT[language] || TEXT.ua;
  return (
    <section className="lunch_entry" ref={host}>
      <h2 className="lunch_entry__title">{title}</h2>
      <Link to="/obid" className="lunch_entry__link" onMouseEnter={playTouch} onClick={() => { entered = true; playDoorCreak(0.15); }}>
        <img src={jar} alt="" width="760" height="760" loading="lazy" decoding="async" />
        <span>{action}</span>
      </Link>
    </section>
  );
};

export default LunchEntry;
