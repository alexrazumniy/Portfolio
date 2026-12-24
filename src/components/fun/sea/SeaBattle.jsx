import { useContext, useEffect, useRef, useState } from "react";
import { ThemeContext } from "../../context/ThemeProvider";
import { createGame } from "./seaEngine";
import { ch, ambient } from "./seaSound";
import SoundButton from "../SoundButton";

const UI = {
  ua: {
    title: "Морський бій", sub: "Класичний радянський ігровий автомат: перископ, торпеди, кораблі на горизонті. Торпеда йде не миттєво — беріть упередження.",
    sign: "МОРСЬКИЙ БІЙ", score: "Очки", time: "Час", torp: "Торпеди", best: "Рекорд",
    hint: "Мишка: наведіть і клацніть. Дотик: тримайте палець, цільтеся, відпустіть — пуск. Клавіші: стрілки та пробіл.",
    start: "СТАРТ", fire: "ПУСК", over: "Кінець бою", sunk: "Потоплено", hitsOf: "пострілів", again: "Ще раз", record: "Новий рекорд!",
    aria: "Ігрове поле «Морський бій»", sound: "Звук",
  },
  ru: {
    title: "Морской бой", sub: "Классический советский игровой автомат: перископ, торпеды, корабли на горизонте. Торпеда идёт не мгновенно — берите упреждение.",
    sign: "МОРСКОЙ БОЙ", score: "Очки", time: "Время", torp: "Торпеды", best: "Рекорд",
    hint: "Мышь: наведите и щёлкните. Касание: держите палец, цельтесь, отпустите — пуск. Клавиши: стрелки и пробел.",
    start: "СТАРТ", fire: "ПУСК", over: "Конец боя", sunk: "Потоплено", hitsOf: "выстрелов", again: "Ещё раз", record: "Новый рекорд!",
    aria: "Игровое поле «Морской бой»", sound: "Звук",
  },
  en: {
    title: "Sea Battle", sub: "A classic Soviet arcade cabinet: periscope, torpedoes, ships on the horizon. A torpedo takes time to arrive, so lead your target.",
    sign: "SEA BATTLE", score: "Score", time: "Time", torp: "Torpedoes", best: "Best",
    hint: "Mouse: aim and click. Touch: hold, aim, release to fire. Keys: arrows and space.",
    start: "START", fire: "FIRE", over: "Battle over", sunk: "Sunk", hitsOf: "shots", again: "Play again", record: "New record!",
    aria: "Sea Battle game field", sound: "Sound",
  },
};

const pad = (n, l) => String(n).padStart(l, "0");

const SeaBattle = () => {
  const { language } = useContext(ThemeContext);
  const ui = UI[language] || UI.ua;
  const canvasRef = useRef(null);
  const game = useRef(null);
  const [hud, setHud] = useState({ state: "idle", score: 0, time: 60, ammo: 12, best: 0 });
  const [over, setOver] = useState(null);
  const [size, setSize] = useState({ w: 800, h: 450 });

  useEffect(() => {
    const g = createGame(canvasRef.current, {
      onHud: setHud,
      onOver: setOver,
      onSize: (w, h) => setSize((s) => (s.w === w ? s : { w, h })),
    });
    game.current = g;
    canvasRef.current.__game = g; // для автотестів
    return () => { g.destroy(); game.current = null; };
  }, []);

  const start = () => { ch.unlock(); setOver(null); game.current && game.current.start(); canvasRef.current && canvasRef.current.focus({ preventScroll: true }); };
  const fire = () => { ch.unlock(); game.current && game.current.fire(); };
  const playing = hud.state === "play";

  return (
    <section className="sea" aria-label={ui.title}>
      <h2 className="sea__title">{ui.title}</h2>
      <p className="sea__sub">{ui.sub}</p>
      <div className="sea__cab">
        <i className="sea__rivet sea__rivet--tl" /><i className="sea__rivet sea__rivet--tr" /><i className="sea__rivet sea__rivet--bl" /><i className="sea__rivet sea__rivet--br" />
        <div className="sea__plate"><span className="sea__star" aria-hidden="true">★</span>{ui.sign}<span className="sea__star" aria-hidden="true">★</span></div>
        <div className="sea__scope">
          <div className="sea__lens" style={{ aspectRatio: `${size.w} / ${size.h}` }}>
            <canvas ref={canvasRef} className="sea__canvas" tabIndex={0} role="application" aria-label={ui.aria} />
            {hud.state === "idle" && (
              <div className="sea__overlay">
                <b className="sea__big">{ui.sign}</b>
                <span className="sea__hint">{ui.hint}</span>
                <button type="button" className="sea__go" onClick={start}>{ui.start}</button>
              </div>
            )}
            {hud.state === "over" && over && (
              <div className="sea__overlay" role="status">
                <b className="sea__big">{ui.over}</b>
                <span className="sea__res">{ui.score}: <em>{over.score}</em></span>
                <span className="sea__hint">{ui.sunk}: {over.kills} · {over.shots} {ui.hitsOf}</span>
                {over.record && <i className="sea__rec">★ {ui.record}</i>}
                <button type="button" className="sea__go" onClick={start}>{ui.again}</button>
              </div>
            )}
          </div>
        </div>
        <div className="sea__panel">
          <div className="sea__disp"><span>{ui.score}</span><b>{pad(hud.score, 4)}</b></div>
          <div className="sea__disp"><span>{ui.time}</span><b className={playing && hud.time <= 10 ? "is-low" : ""}>{pad(hud.time, 2)}</b></div>
          <div className="sea__disp"><span>{ui.torp}</span>
            <b className="sea__torps" aria-label={String(hud.ammo)}>
              {Array.from({ length: 15 }, (_, n) => <i key={n} className={n < hud.ammo ? "is-on" : ""} />)}
            </b>
          </div>
          <div className="sea__disp"><span>{ui.best}</span><b>{pad(hud.best, 4)}</b></div>
          <div className="sea__btns">
            <button type="button" className="sea__fire" onClick={fire} disabled={!playing} aria-label={ui.fire}>{ui.fire}</button>
            <SoundButton channel={ch} label={ui.sound} onChange={(on) => { if (!on) ambient(false); }} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default SeaBattle;
