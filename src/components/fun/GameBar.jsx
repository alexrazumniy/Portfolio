/* eslint-disable react/prop-types */
import { useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ThemeContext } from "../context/ThemeProvider";
import { arcade } from "../utils/arcadeAudio";
import { useMedia } from "../../helpers/useMedia";

// Плашка «Закінчити гру» над автоматом: з'являється, поки йде гра, і липне під шапкою, тож видна завжди.
// На телефоні вона стоїть збоку, під кнопкою меню: спершу з підписом, за мить лише круглий «✕», щоб не закривати гру.
// slot — місце всередині автомата: якщо воно є, на телефоні кнопка стоїть там (Тетріс: збоку вона накривала б «Далі»).
// Esc закінчує гру, клік чи дотик поза автоматом ставить її на паузу — і клавіші знову належать сторінці.
const UI = {
  ua: { exit: "Закінчити гру", brief: "Закінчити", resume: "Продовжити", paused: "Пауза" },
  ru: { exit: "Закончить игру", brief: "Закончить", resume: "Продолжить", paused: "Пауза" },
  en: { exit: "End game", brief: "End game", resume: "Resume", paused: "Paused" },
};

const PHONE = "(max-width: 900px), (max-height: 500px) and (pointer: coarse)";
const LABEL_MS = 2600; // скільки підпис видно на телефоні

const GameBar = ({ owner, playing, paused, box, slot, onPause, onResume, onExit }) => {
  const { language } = useContext(ThemeContext);
  const ui = UI[language] || UI.ua;
  const phone = useMedia(PHONE);
  const [small, setSmall] = useState(false);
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

  // підпис згортається, щойно гра пішла; на паузі видно обидві кнопки повністю
  useEffect(() => {
    setSmall(false);
    if (!playing || paused) return undefined;
    const id = setTimeout(() => setSmall(true), LABEL_MS);
    // дверцята «Вийти» на телефоні стоять на кнопках ігор, тож під час гри ховаються (cuckoo.scss)
    document.body.classList.add("game-on");
    return () => { clearTimeout(id); document.body.classList.remove("game-on"); };
  }, [playing, paused]);

  if (phone && slot) {
    return (
      <div className="gamebar">
        {playing && createPortal(<button type="button" className="gamebar__btn gamebar__btn--slot" onClick={exit} aria-label={ui.exit}><span aria-hidden="true">✕</span> {ui.brief}</button>, slot)}
      </div>
    );
  }

  const buttons = playing && (
    <div className={`gamebar__in${phone ? " gamebar__in--side" : ""}${small ? " is-small" : ""}`} ref={bar}>
      {paused && <span className="gamebar__state">{ui.paused}</span>}
      {paused && <button type="button" className="gamebar__btn gamebar__btn--go" onClick={onResume}>▶ {ui.resume}</button>}
      <button type="button" className="gamebar__btn" onClick={exit} aria-label={ui.exit} title={phone ? ui.exit : undefined}><span aria-hidden="true">✕</span> <span className="gamebar__text">{ui.exit}</span><kbd>Esc</kbd></button>
    </div>
  );
  // сторінка має transform, у ній position: fixed не тримається екрана, тож на телефоні кнопка живе просто в body
  return <div className="gamebar">{phone && buttons ? createPortal(buttons, document.body) : buttons}</div>;
};

export default GameBar;
