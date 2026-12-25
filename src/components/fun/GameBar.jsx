/* eslint-disable react/prop-types */
import { useContext, useEffect, useRef } from "react";
import { ThemeContext } from "../context/ThemeProvider";
import { arcade } from "../utils/arcadeAudio";

// Плашка «Закінчити гру» над автоматом: з'являється, поки йде гра, і липне під шапкою, тож видна завжди.
// Esc закінчує гру, клік чи дотик поза автоматом ставить її на паузу — і клавіші знову належать сторінці.
const UI = {
  ua: { exit: "Закінчити гру", resume: "Продовжити", paused: "Пауза" },
  ru: { exit: "Закончить игру", resume: "Продолжить", paused: "Пауза" },
  en: { exit: "End game", resume: "Resume", paused: "Paused" },
};

const GameBar = ({ owner, playing, paused, box, onPause, onResume, onExit }) => {
  const { language } = useContext(ThemeContext);
  const ui = UI[language] || UI.ua;
  const bar = useRef(null);
  const act = useRef({});
  act.current = { onPause, onExit };

  const exit = () => {
    act.current.onExit();
    if (arcade.owner === owner) arcade.owner = null;
    if (document.activeElement) document.activeElement.blur();
  };
  const exitRef = useRef(exit);
  exitRef.current = exit;

  useEffect(() => {
    if (!playing) return undefined;
    const onKey = (e) => {
      if (e.key !== "Escape" || arcade.owner !== owner) return;
      e.preventDefault();
      exitRef.current();
    };
    const onDown = (e) => {
      const inside = [box.current, bar.current].some((el) => el && el.contains(e.target));
      // натиск на смугу прокрутки приходить від самого <html>
      if (!inside && e.target !== document.documentElement) act.current.onPause();
    };
    window.addEventListener("keydown", onKey, true);
    if (!paused) document.addEventListener("pointerdown", onDown, true);
    return () => { window.removeEventListener("keydown", onKey, true); document.removeEventListener("pointerdown", onDown, true); };
  }, [playing, paused, owner, box]);

  return (
    <div className="gamebar" ref={bar}>
      {playing && (
        <div className="gamebar__in">
          {paused && <span className="gamebar__state">{ui.paused}</span>}
          {paused && <button type="button" className="gamebar__btn gamebar__btn--go" onClick={onResume}>▶ {ui.resume}</button>}
          <button type="button" className="gamebar__btn" onClick={exit}><span aria-hidden="true">✕</span> {ui.exit}<kbd>Esc</kbd></button>
        </div>
      )}
    </div>
  );
};

export default GameBar;
