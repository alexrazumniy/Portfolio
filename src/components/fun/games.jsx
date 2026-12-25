/* eslint-disable react/prop-types */
import { Suspense, useContext } from "react";
import { ThemeContext } from "../context/ThemeProvider";
import { Guard, lazyBlock } from "../../helpers/safeLazy";

// Ігри: кожна — окремий шматок коду. Є в «Моє IT минуле» (GameRoom) і на власній сторінці #/game/<id> (GamePage).
const load = {
  sea: () => import("./sea/SeaBattle.jsx"),
  tetris: () => import("./tetris/Tetris.jsx"),
  wolf: () => import("./wolf/Wolf.jsx"),
};
export const GAMES = {
  wolf: { Game: lazyBlock(load.wolf), minHeight: 720, name: { ua: "Ну, погоди!", ru: "Ну, погоди!", en: "Nu, pogodi!" } },
  tetris: { Game: lazyBlock(load.tetris), minHeight: 820, name: { ua: "Тетріс", ru: "Тетрис", en: "Tetris" } },
  sea: { Game: lazyBlock(load.sea), minHeight: 790, name: { ua: "Морський бій", ru: "Морской бой", en: "Sea Battle" } },
};
export const prefetchGames = () => Object.values(load).forEach((fn) => fn().catch(() => {}));

const LOADING = { ua: "Завантажується", ru: "Загружается", en: "Loading" };

export const GameSlot = ({ id }) => {
  const { language } = useContext(ThemeContext);
  const { Game, minHeight, name } = GAMES[id];
  return (
    <Guard>
      <Suspense fallback={(
        <div className="gameroom__loading" style={{ minHeight }} role="status">
          <i aria-hidden="true" />{LOADING[language] || LOADING.ua}: {name[language] || name.ua}
        </div>
      )}>
        <Game />
      </Suspense>
    </Guard>
  );
};
