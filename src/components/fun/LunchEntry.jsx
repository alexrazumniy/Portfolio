import { useContext } from "react";
import { Link } from "react-router-dom";
import { ThemeContext } from "../context/ThemeProvider";
import { playDoorCreak, playTouch } from "../utils/sound.jsx";
import jar from "../../assets/lunch/closed.webp";

// Вхід до судка (#/obid) поруч з іграми. Назва не видає відгадку.
const TEXT = {
  ua: ["Судок, який не здається", "Спробувати відкрити"],
  ru: ["Судок, который не сдаётся", "Попробовать открыть"],
  en: ["The lunch box that won’t give in", "Try to open it"],
};

const LunchEntry = () => {
  const { language } = useContext(ThemeContext);
  const [title, action] = TEXT[language] || TEXT.ua;
  return (
    <section className="lunch_entry">
      <h2 className="lunch_entry__title">{title}</h2>
      <Link to="/obid" className="lunch_entry__link" onMouseEnter={playTouch} onClick={() => playDoorCreak(0.15)}>
        <img src={jar} alt="" width="760" height="760" loading="lazy" decoding="async" />
        <span>{action}</span>
      </Link>
    </section>
  );
};

export default LunchEntry;
