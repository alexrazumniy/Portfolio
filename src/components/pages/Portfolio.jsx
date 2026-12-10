import { useContext, useState } from "react";
import { ThemeContext } from "../context/ThemeProvider";
import { projectslist } from "../../helpers/projectsList";
import Reveal from "../Reveal";
import SkillsFilm from "../SkillsFilm.jsx";
import StudentsFilm from "../StudentsFilm.jsx";
import HardParts from "../HardParts.jsx";
import Darts from "../fun/Darts.jsx";
import { playOldDoor } from "../utils/sound.jsx";

// клік по вебпроєкту: картинка відчиняється як двері зі скрипом, потім відкриваємо сайт у новій вкладці
const openWithCreak = (e, link, onOpen) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return; // звичайна поведінка для «відкрити в новій вкладці»
  e.preventDefault();
  playOldDoor();
  onOpen?.();
  const w = window.open("about:blank", "_blank");
  setTimeout(() => {
    if (w) { w.opener = null; w.location.href = link; } else window.location.href = link;
  }, 900);
};

// Картинка з фіксованими пропорціями: місце зарезервоване заздалегідь,
// тому сторінка не «стрибає», а зображення плавно проявляється після завантаження
const SmoothImage = ({ src, alt }) => {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className={`web_card__frame ${loaded ? "is-loaded" : ""}`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        width="800"
        height="460"
        onLoad={() => setLoaded(true)}
      />
    </div>
  );
};

const Portfolio = () => {
  const { t } = useContext(ThemeContext);
  const [opening, setOpening] = useState(null);
  const openDoor = (id) => {
    setOpening(id);
    // коли повернуться на вкладку — двері вже знову зачинені
    setTimeout(() => setOpening((cur) => (cur === id ? null : cur)), 2200);
  };

  return (
    <main className="web_history">
      <SkillsFilm />
      <StudentsFilm />
      <Reveal as="h1" className="web_history__title">{t("Web history title")}</Reveal>
      <Reveal as="p" className="web_history__intro" delay={100}>{t("Web history intro")}</Reveal>

      <ul className="web_history__list">
        {projectslist.map(({ id, img, name, title, technology, link }, i) => (
          <Reveal as="li" key={id} className={`web_card${opening === id ? " web_card--opening" : ""}`} delay={(i % 2) * 400}>
            <a href={link} target="_blank" rel="noreferrer" className="web_card__link" onClick={(e) => openWithCreak(e, link, () => openDoor(id))}>
              <SmoothImage src={img} alt={name} />
              <div className="web_card__body">
                <span className="web_card__type">{t(title)}</span>
                <h3 className="web_card__name">{name}</h3>
                <p className="web_card__tech">{technology}</p>
                <span className="web_card__open">{t("Open project")} ↗</span>
              </div>
            </a>
          </Reveal>
        ))}
      </ul>

      <HardParts />
      <Darts />

      <Reveal as="p" className="web_history__outro">{t("Web history outro")}</Reveal>
    </main>
  );
};

export default Portfolio;
