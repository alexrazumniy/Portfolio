import { useContext } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ThemeContext } from "../context/ThemeProvider";
import { GAMES, GameSlot } from "../fun/games";
import DoorLink from "../fun/DoorLink";
import { EXIT_LABEL, exitOf } from "../../helpers/rooms";

// Одна гра за прямим посиланням: #/game/wolf, #/game/tetris, #/game/sea, #/game/darts
const MORE = { ua: "Інші ігри", ru: "Другие игры", en: "Other games" };

const GamePage = () => {
  const { language } = useContext(ThemeContext);
  const { id } = useParams();
  if (!Object.keys(GAMES).includes(id)) return <Navigate to="/games" replace />;
  const exit = exitOf(`/game/${id}`);
  return (
    <main className="web_history game_page">
      {/* на телефоні замість цих дверцят закріплена кнопка внизу екрана (DoorTab) */}
      <DoorLink back to={exit.to} uid="gp" label="[EXIT]" className="exit_door room_exit" title={exit.title[language] || exit.title.ua}>
        <span>{EXIT_LABEL[language] || EXIT_LABEL.ua}</span>
      </DoorLink>
      <GameSlot key={id} id={id} />
      {/* replace: «Вийти» з будь-якої гри веде до карток, а не до попередньої гри */}
      <nav className="game_page__more" aria-label={MORE[language] || MORE.ua}>
        {Object.keys(GAMES).filter((k) => k !== id).map((k) => <Link key={k} to={`/game/${k}`} replace>{GAMES[k].name[language] || GAMES[k].name.ua}</Link>)}
      </nav>
    </main>
  );
};

export default GamePage;
