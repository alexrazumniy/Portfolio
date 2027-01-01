/* eslint-disable react/prop-types */
import { Suspense, useContext, useEffect, useMemo, useRef, useState } from "react";
import { ThemeContext } from "../context/ThemeProvider";
import { Guard, lazyGame } from "../../helpers/safeLazy";

// Ігри: кожна — окремий шматок коду. Вхід з карток «Ігрової кімнати» (#/games), кожна гра — на власній сторінці #/game/<id> (GamePage).
// chunk — назва файлу гри: за нею впізнаємо в стеку помилки, що зламалася саме вона
export const GAMES = {
  wolf: { load: () => import("./wolf/Wolf.jsx"), chunk: "Wolf", minHeight: 720, name: { ua: "Ну, погоди!", ru: "Ну, погоди!", en: "Nu, pogodi!" } },
  tetris: { load: () => import("./tetris/Tetris.jsx"), chunk: "Tetris", minHeight: 820, name: { ua: "Тетріс", ru: "Тетрис", en: "Tetris" } },
  sea: { load: () => import("./sea/SeaBattle.jsx"), chunk: "SeaBattle", minHeight: 790, name: { ua: "Морський бій", ru: "Морской бой", en: "Sea Battle" } },
  darts: { load: () => import("./Darts.jsx"), chunk: "Darts", minHeight: 520, name: { ua: "Дартс", ru: "Дартс", en: "Darts" } },
};
export const prefetchGames = () => Object.values(GAMES).forEach(({ load }) => load().catch(() => {}));

const UI = {
  ua: { loading: "Завантажується", slow: "Це триває довше, ніж звичайно. Можливо, повільний інтернет.", all: "До всіх ігор" },
  ru: { loading: "Загружается", slow: "Это длится дольше обычного. Возможно, медленный интернет.", all: "Ко всем играм" },
  en: { loading: "Loading", slow: "This is taking longer than usual. The connection may be slow.", all: "All games" },
};
const SLOW_MS = 10000;

const Loading = ({ ui, name, minHeight }) => {
  const [slow, setSlow] = useState(false);
  useEffect(() => { const t = setTimeout(() => setSlow(true), SLOW_MS); return () => clearTimeout(t); }, []);
  return (
    <div className="gameroom__loading" style={{ minHeight }} role="status">
      <i aria-hidden="true" />{ui.loading}: {name}
      {slow && <div className="load_failed load_failed--slow"><p>{ui.slow}</p><div className="load_failed__acts"><a href="#/games">{ui.all}</a></div></div>}
    </div>
  );
};

// браузер сам скасував звук чи повноекранний режим — це не поломка гри
const HARMLESS = /^(AbortError|NotAllowedError)$/;

export const GameSlot = ({ id }) => {
  const { language } = useContext(ThemeContext);
  const ui = UI[language] || UI.ua;
  const { load, chunk, minHeight, name } = GAMES[id];
  const title = name[language] || name.ua;
  const guard = useRef(null);
  const [attempt, setAttempt] = useState(0);
  // нова спроба — нове завантаження: невдале React запам'ятовує назавжди
  const Game = useMemo(() => lazyGame(load), [load, attempt]); // eslint-disable-line react-hooks/exhaustive-deps

  // React не ловить помилок у таймерах, анімації й обробниках подій, тож для гри стежимо за ними самі
  useEffect(() => {
    const mine = new RegExp(`/${chunk}[-.][^/]*js`);
    const check = (err) => { if (err?.stack && !HARMLESS.test(err.name) && mine.test(err.stack)) guard.current?.fail(err); };
    const onError = (e) => check(e.error);
    const onReject = (e) => check(e.reason);
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onReject);
    return () => { window.removeEventListener("error", onError); window.removeEventListener("unhandledrejection", onReject); };
  }, [chunk]);

  return (
    <Guard ref={guard} kind="game" name={title} onRetry={() => setAttempt((n) => n + 1)} back={{ to: "/games", label: ui.all }}>
      <Suspense fallback={<Loading ui={ui} name={title} minHeight={minHeight} />}>
        <Game />
      </Suspense>
    </Guard>
  );
};
