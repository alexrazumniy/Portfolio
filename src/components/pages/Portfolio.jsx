import { useContext, useEffect, useRef, useState } from "react";
import { ThemeContext } from "../context/ThemeProvider";
import { projectslist } from "../../helpers/projectsList";
import Reveal from "../Reveal";
import SkillsFilm from "../SkillsFilm.jsx";
import StudentsFilm from "../StudentsFilm.jsx";
import HardParts from "../HardParts.jsx";
import DarkPast from "../fun/DarkPast.jsx";
import { playOldDoor } from "../utils/sound.jsx";
import DoorLink from "../fun/DoorLink";
import { GAME_SIGN } from "../../helpers/rooms";

// дверцята внизу сторінки: звідси — до ігор
const TO_GAMES = {
  ua: ["Втомились читати? Ігрова поруч", "Зайти в «Ігрову кімнату»"],
  ru: ["Устали читать? Игровая рядом", "Зайти в «Игровую комнату»"],
  en: ["Tired of reading? The game room is next door", "Enter the game room"],
};

// тапочки зі стрілкою тимчасово вимкнені (можна повернути: true)
const SHOW_WALK = false;

// клік по вебпроєкту: картинка відчиняється як двері зі скрипом, потім відкриваємо сайт у новій вкладці
const openWithCreak = (e, link, onOpen) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return; // звичайна поведінка для «відкрити в новій вкладці»
  e.preventDefault();
  playOldDoor();
  onOpen?.();
  const w = window.open("about:blank", "_blank");
  setTimeout(() => {
    if (w) { w.opener = null; w.location.href = link; } else window.location.href = link;
  }, 520);
};

const WALK = { ua: "Зайди, глянь :)", en: "Come in, take a look :)", ru: "Зайди, глянь :)" };
// тапочки (вигляд згори): лівий трохи позаду, правий — на крок попереду, над ними вигнута стрілка
const Slippers = () => (
  <svg className="walk__svg" viewBox="0 0 120 150" aria-hidden="true">
    <path className="walk__arrow" d="M60 54 C60 34 66 20 78 10" />
    <path className="walk__arrow" d="M68 10 L79 9 L78 21" />
    <g transform="translate(20 70) rotate(-6)">
      <ellipse cx="17" cy="34" rx="15" ry="33" className="walk__sole" />
      <ellipse cx="17" cy="36" rx="10.5" ry="26" className="walk__inner" />
      <path d="M2.5 22 Q17 6 31.5 22 L31 36 Q17 26 3 36 Z" className="walk__strap" />
    </g>
    <g transform="translate(64 50) rotate(6)">
      <ellipse cx="17" cy="34" rx="15" ry="33" className="walk__sole" />
      <ellipse cx="17" cy="36" rx="10.5" ry="26" className="walk__inner" />
      <path d="M2.5 22 Q17 6 31.5 22 L31 36 Q17 26 3 36 Z" className="walk__strap" />
    </g>
  </svg>
);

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
  const { t, language } = useContext(ThemeContext);
  const [opening, setOpening] = useState(null);
  // курсор затримався на картці понад 0,5 с — з'являються тапочки зі стрілкою «Пройти»
  const [walk, setWalk] = useState(null);
  const walkTimer = useRef(0);
  const hoverOn = (id) => { clearTimeout(walkTimer.current); walkTimer.current = setTimeout(() => setWalk(id), 500); };
  const hoverOff = (id) => { clearTimeout(walkTimer.current); setWalk((cur) => (cur === id ? null : cur)); };
  const openDoor = (id) => {
    setOpening(id);
    // коли повернуться на вкладку — двері вже знову зачинені
    setTimeout(() => setOpening((cur) => (cur === id ? null : cur)), 2200);
  };
  // повернулись на вкладку / кнопкою «назад» — двері одразу зачинені, без анімації
  useEffect(() => {
    const reset = () => { if (document.visibilityState !== "hidden") { setOpening(null); setWalk(null); } };
    window.addEventListener("focus", reset);
    window.addEventListener("pageshow", reset);
    document.addEventListener("visibilitychange", reset);
    return () => { window.removeEventListener("focus", reset); window.removeEventListener("pageshow", reset); document.removeEventListener("visibilitychange", reset); };
  }, []);

  return (
    <main className="web_history">
      <SkillsFilm />
      <StudentsFilm />
      <DoorLink back to="/" uid="x" label="[EXIT]" className="exit_door" title={{ ua: "Вийти з «Моє IT минуле»", ru: "Выйти из «Моё IT прошлое»", en: "Leave “My IT past”" }[language] || "Вийти"}>
        <span>{{ ua: "Вийти", ru: "Выйти", en: "Exit" }[language] || "Вийти"}</span>
      </DoorLink>
      <Reveal as="h1" className="web_history__title">{t("Web history title")}</Reveal>
      <Reveal as="p" className="web_history__intro" delay={100}>{t("Web history intro")}</Reveal>

      <DarkPast />

      <ul className="web_history__list">
        {projectslist.map(({ id, img, name, title, technology, link }, i) => (
          <Reveal as="li" key={id} className={`web_card${opening === id ? " web_card--opening" : ""}${walk === id ? " web_card--walk" : ""}`} delay={(i % 2) * 400}>
            <div className="web_card__hang">
            <a href={link} target="_blank" rel="noreferrer" className="web_card__link" onClick={(e) => openWithCreak(e, link, () => openDoor(id))} onPointerEnter={(e) => SHOW_WALK && e.pointerType !== "touch" && hoverOn(id)} onPointerLeave={() => hoverOff(id)}>
              <div className="web_card__door">
                <SmoothImage src={img} alt={name} />
                {SHOW_WALK && (
                  <span className="walk" aria-hidden="true">
                    <Slippers />
                    <b className="walk__label">{WALK[language] || WALK.ua}</b>
                  </span>
                )}
              </div>
              <div className="web_card__body">
                <span className="web_card__type">{t(title)}</span>
                <h3 className="web_card__name">{name}</h3>
                <p className="web_card__tech">{technology}</p>
              </div>
            </a>
            </div>
          </Reveal>
        ))}
      </ul>

      <HardParts />

      <Reveal as="p" className="web_history__outro">{t("Web history outro")}</Reveal>
      <DoorLink to="/games" uid="pg" label={GAME_SIGN[language] || GAME_SIGN.ua} className="to_games" title={TO_GAMES[language]?.[1] || TO_GAMES.ua[1]}>
        <span>{TO_GAMES[language]?.[0] || TO_GAMES.ua[0]}</span>
      </DoorLink>
    </main>
  );
};

export default Portfolio;
