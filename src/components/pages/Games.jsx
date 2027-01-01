/* eslint-disable react/prop-types */
import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ThemeContext } from "../context/ThemeProvider";
import { GAMES, prefetchGames } from "../fun/games";
import DoorLink from "../fun/DoorLink";
import { EXIT_LABEL, exitOf } from "../../helpers/rooms";
import { DARTS_PER_ROUND } from "../../helpers/dartsConfig";
import { playDoorCreak, playSoftClick, playTouch } from "../utils/sound.jsx";
import sea from "../../assets/games/sea.webp";
import tetris from "../../assets/games/tetris.webp";
import wolf from "../../assets/games/wolf.webp";
import darts from "../../assets/games/darts.webp";
import jar from "../../assets/games/jar.webp";

// «Ігрова кімната» (#/games): картки-полички. Нова гра — ще один запис у CARDS і в fun/games.jsx.
const UI = {
  ua: { title: "Ігрова кімната", sub: "Чотири гри й один судок. Обирай будь-що.", play: "Грати", open: "Відкрити", best: "рекорд", of: "з" },
  ru: { title: "Игровая комната", sub: "Четыре игры и один судок. Выбирай что угодно.", play: "Играть", open: "Открыть", best: "рекорд", of: "из" },
  en: { title: "Game room", sub: "Four games and one lunch box. Pick anything.", play: "Play", open: "Open", best: "best", of: "of" },
};

const CARDS = [
  { id: "sea", img: sea, best: "seaBattleBest", about: { ua: "Перископ і десять торпед", ru: "Перископ и десять торпед", en: "A periscope and ten torpedoes" } },
  { id: "tetris", img: tetris, best: "tetrisBest", about: { ua: "Класика з живою музикою", ru: "Классика с живой музыкой", en: "The classic with lively music" } },
  { id: "wolf", img: wolf, best: "wolfBest", about: { ua: "Вовк ловить яйця з жолобів", ru: "Волк ловит яйца с желобов", en: "The wolf catches rolling eggs" } },
  { id: "darts", img: darts, best: "dartsBestHits", outOf: DARTS_PER_ROUND, about: { ua: "Десять дротиків, мішень не стоїть", ru: "Десять дротиков, мишень не стоит", en: "Ten darts, a target that won’t stay still" } },
  // назва не видає відгадку
  { id: "jar", img: jar, to: "/obid", name: { ua: "Судок, який не здається", ru: "Судок, который не сдаётся", en: "The lunch box that won’t give in" }, about: { ua: "Що там написано?", ru: "Что там написано?", en: "What does it say?" } },
];

const readBest = (key) => { try { return Number(localStorage.getItem(key)) || 0; } catch { return 0; } };

// картинка не завантажилась — на поличці лишається значок, картка працює далі
const CardImage = ({ src, icon }) => {
  const [broken, setBroken] = useState(false);
  if (broken) return <span className="game_card__noimg" aria-hidden="true">{icon}</span>;
  return <img src={src} alt="" draggable="false" onError={() => setBroken(true)} />;
};

const Games = () => {
  const { language } = useContext(ThemeContext);
  const say = (texts) => texts[language] || texts.ua;
  const ui = say(UI);
  const exit = exitOf("/games");
  const [best] = useState(() => Object.fromEntries(CARDS.filter((c) => c.best).map((c) => [c.id, readBest(c.best)])));

  // картки вже показано — тихо забираємо файли ігор, щоб гра відкривалася одразу
  useEffect(() => {
    if (navigator.connection?.saveData) return undefined;
    const timer = setTimeout(prefetchGames, 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <main className="web_history games">
      <DoorLink back to={exit.to} uid="gr" label="[EXIT]" className="exit_door room_exit" title={say(exit.title)}>
        <span>{say(EXIT_LABEL)}</span>
      </DoorLink>
      <h1 className="games__title">{ui.title}</h1>
      <p className="games__sub">{ui.sub}</p>
      <ul className="games__list">
        {CARDS.map(({ id, img, to, name, about, outOf }) => (
          <li key={id} className={`game_card game_card--${id}`}>
            <Link to={to || `/game/${id}`} className="game_card__link" onMouseEnter={playTouch} onClick={() => (to ? playDoorCreak(0.15) : playSoftClick(true))}>
              <span className="game_card__shelf">
                <CardImage src={img} icon={to ? "🥣" : "🎮"} />
                <span className="game_card__go" aria-hidden="true">{to ? ui.open : ui.play}</span>
              </span>
              <span className="game_card__text">
                <b>{say(name || GAMES[id].name)}</b>
                {best[id] > 0 && <i>{ui.best} {best[id].toLocaleString("uk-UA")}{outOf ? ` ${ui.of} ${outOf}` : ""}</i>}
                <small>{say(about)}</small>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
};

export default Games;
