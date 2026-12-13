import { useContext } from "react";
import { ThemeContext } from "../context/ThemeProvider.jsx";
import { mapObjects } from "../../helpers/mapObjects";
import { localize } from "../../helpers/localize";
import Reveal from "../Reveal.jsx";
import { playTouch } from "../utils/sound.jsx";

// Ключові проєкти: різні типи об'єктів, короткі картки без розписаного опису.
const ICON = { logistics: "🏭", boiler: "🔥", fuel: "⛽", treatment: "💧", food: "🍽️" };
const LABEL = {
  2: { ua: "II група · дозвіл на викиди", ru: "II группа · разрешение на выбросы", en: "Group II · emission permit" },
  3: { ua: "III група · дозвіл на викиди", ru: "III группа · разрешение на выбросы", en: "Group III · emission permit" },
};
const is = (type, city, year) => (o) => o.type === type && o.city.ua.startsWith(city) && o.year === year;
const PICKS = [
  is("boiler", "Горішні", 2026),
  is("logistics", "Харків", 2026),
  is("treatment", "Козятин", 2025),
  is("fuel", "Харків", 2026),
  is("food", "Харків", 2025),
];
const keyObjects = PICKS.map((f) => mapObjects.find(f)).filter(Boolean);
// ОВД — другою карткою (немає серед точок карти)
const OVD = {
  id: "ovd-fuel-kharkiv-2021",
  icon: "⛽",
  title: { ua: "ОВД · реконструкція АЗС (СВГ)", ru: "ОВД · реконструкция АЗС (СУГ)", en: "EIA · filling station upgrade (LPG)" },
  city: { ua: "Харків", ru: "Харьков", en: "Kharkiv" },
  year: 2021,
  badge: { ua: "ОВД · висновок отримано", ru: "ОВД · заключение получено", en: "EIA · conclusion received" },
};
const cards = [
  ...keyObjects.slice(0, 1).map((o) => ({ id: o.id, icon: ICON[o.type] || "🏭", title: o.typeLabel, city: o.city, year: o.year, group: o.group })),
  { ...OVD, group: "ovd" },
  ...keyObjects.slice(1).map((o) => ({ id: o.id, icon: ICON[o.type] || "🏭", title: o.typeLabel, city: o.city, year: o.year, group: o.group })),
];

const KeyProjects = () => {
  const { language } = useContext(ThemeContext);
  return (
    <div className="keyp">
      {cards.map((o, i) => (
        <Reveal key={o.id} className="keyp__card" delay={(i % 3) * 90} onMouseEnter={playTouch}>
          <span className="keyp__icon" aria-hidden="true">{o.icon}</span>
          <h3>{localize(o.title, language)}</h3>
          <p className="keyp__place">📍 {localize(o.city, language)} · {o.year}</p>
          <span className={`keyp__badge keyp__badge--g${o.group}`}>{o.badge ? localize(o.badge, language) : (LABEL[o.group] || LABEL[3])[language] || (LABEL[o.group] || LABEL[3]).ua}</span>
        </Reveal>
      ))}
    </div>
  );
};

export default KeyProjects;
