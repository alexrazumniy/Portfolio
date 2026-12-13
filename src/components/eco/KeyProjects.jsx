import { useContext } from "react";
import { ThemeContext } from "../context/ThemeProvider.jsx";
import { mapObjects } from "../../helpers/mapObjects";
import { localize } from "../../helpers/localize";
import Reveal from "../Reveal.jsx";
import { playTouch } from "../utils/sound.jsx";

// Ключові проєкти — об'єкти II групи з карти: короткі картки без розписаного опису.
// Свіжіші зверху; серед 2026 року першою — котельня в Горішніх Плавнях.
const ICON = { logistics: "🏭", boiler: "🔥", fuel: "⛽" };
const LABEL = { ua: "II група · дозвіл на викиди", ru: "II группа · разрешение на выбросы", en: "Group II · emission permit" };
const first = (o) => (o.city.ua.startsWith("Горішні") ? 1 : 0);
const keyObjects = mapObjects
  .filter((o) => o.group === 2)
  .sort((a, b) => b.year - a.year || first(b) - first(a))
  .slice(0, 6);

const KeyProjects = () => {
  const { language } = useContext(ThemeContext);
  return (
    <div className="keyp">
      {keyObjects.map((o, i) => (
        <Reveal key={o.id} className="keyp__card" delay={(i % 3) * 90} onMouseEnter={playTouch}>
          <span className="keyp__icon" aria-hidden="true">{ICON[o.type] || "🏭"}</span>
          <h3>{localize(o.typeLabel, language)}</h3>
          <p className="keyp__place">📍 {localize(o.city, language)} · {o.year}</p>
          <span className="keyp__badge">{LABEL[language] || LABEL.ua}</span>
        </Reveal>
      ))}
    </div>
  );
};

export default KeyProjects;
