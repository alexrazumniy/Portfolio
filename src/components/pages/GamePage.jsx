import { useContext } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ThemeContext } from "../context/ThemeProvider";
import { GAMES, GameSlot } from "../fun/games";

// Одна гра за прямим посиланням: #/game/wolf, #/game/tetris, #/game/sea
const UI = {
  ua: { more: "Інші ігри", past: "Моє IT минуле" },
  ru: { more: "Другие игры", past: "Моё IT прошлое" },
  en: { more: "Other games", past: "My IT past" },
};

const GamePage = () => {
  const { language } = useContext(ThemeContext);
  const { id } = useParams();
  const ui = UI[language] || UI.ua;
  if (!Object.keys(GAMES).includes(id)) return <Navigate to="/portfolio" replace />;
  return (
    <main className="web_history game_page">
      <GameSlot key={id} id={id} />
      <nav className="game_page__more" aria-label={ui.more}>
        {Object.keys(GAMES).filter((k) => k !== id).map((k) => <Link key={k} to={`/game/${k}`}>{GAMES[k].name[language] || GAMES[k].name.ua}</Link>)}
        <Link to="/portfolio">{ui.past}</Link>
      </nav>
    </main>
  );
};

export default GamePage;
