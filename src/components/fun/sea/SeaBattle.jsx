import { useContext, useEffect, useRef, useState } from "react";
import { ThemeContext } from "../../context/ThemeProvider";
import { createGame } from "./seaEngine";
import { ch, stopAll } from "./seaSound";
import SoundButton from "../SoundButton";

const UI = {
  ua: {
    title: "Морський бій", sub: "Автомат 1970-х: обрієм іде корабель, наведіть перископ і пустіть торпеду. Вона пливе понад секунду, тож цільтеся трохи поперед корабля.",
    sign: "МОРСЬКИЙ БІЙ", score: "Очки", hits: "Влучань", left: "Ліворуч", right: "Праворуч", bonus: "Призова гра!", torp: "Торпеди", best: "Рекорд",
    hint: "Наводьте перископ ліворуч-праворуч, пуск — пробіл, клік або кнопка. Десять торпед; усі в ціль — призова гра.", aimKeys: "приціл", fireKey: "пуск", hold: "Shift — швидше", newBest: "РЕКОРД!",
    start: "СТАРТ", fire: "ПУСК", over: "Кінець бою", sunk: "Потоплено", hitsOf: "пострілів", again: "Ще раз", record: "Новий рекорд!",
    aria: "Ігрове поле «Морський бій»", sound: "Звук",
  },
  ru: {
    title: "Морской бой", sub: "Автомат 1970-х: по горизонту идёт корабль, наведите перископ и пустите торпеду. Она плывёт больше секунды, так что цельтесь чуть впереди корабля.",
    sign: "МОРСКОЙ БОЙ", score: "Очки", hits: "Попаданий", left: "Влево", right: "Вправо", bonus: "Призовая игра!", torp: "Торпеды", best: "Рекорд",
    hint: "Наводите перископ влево-вправо, пуск — пробел, клик или кнопка. Десять торпед; все в цель — призовая игра.", aimKeys: "прицел", fireKey: "пуск", hold: "Shift — быстрее", newBest: "РЕКОРД!",
    start: "СТАРТ", fire: "ПУСК", over: "Конец боя", sunk: "Потоплено", hitsOf: "выстрелов", again: "Ещё раз", record: "Новый рекорд!",
    aria: "Игровое поле «Морской бой»", sound: "Звук",
  },
  en: {
    title: "Sea Battle", sub: "A 1970s arcade machine: a ship crosses the horizon, turn the periscope and launch a torpedo. It takes over a second to arrive, so aim slightly ahead.",
    sign: "SEA BATTLE", score: "Score", hits: "Hits", left: "Left", right: "Right", bonus: "Bonus game!", torp: "Torpedoes", best: "Best",
    hint: "Turn the periscope left and right; fire with space, a click or the button. Ten torpedoes; hit with all of them for a bonus game.", aimKeys: "aim", fireKey: "fire", hold: "Shift — faster", newBest: "HI-SCORE!",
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
  const [hud, setHud] = useState({ state: "idle", score: 0, ammo: 10, kills: 0, shots: 0, best: 0 });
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
  const turn = (dir) => {
    const set = (on) => () => game.current && game.current.hold(dir, on);
    return { onPointerDown: (e) => { e.currentTarget.setPointerCapture(e.pointerId); set(true)(); }, onPointerUp: set(false), onPointerCancel: set(false), onLostPointerCapture: set(false), onContextMenu: (e) => e.preventDefault() };
  };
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
          <div className="sea__disp"><span>{ui.hits}</span><b>{hud.kills}/{hud.shots}</b></div>
          <div className="sea__disp"><span>{hud.bonus ? ui.bonus : ui.torp}</span>
            <b className="sea__torps" aria-label={String(hud.ammo)}>
              {Array.from({ length: hud.bonus ? 3 : 10 }, (_, n) => <i key={n} className={n < hud.ammo ? "is-on" : ""} />)}
            </b>
          </div>
          <div className={`sea__disp sea__disp--hi${hud.newBest ? " is-new" : ""}`}><span>{hud.newBest ? ui.newBest : ui.best}</span><b>{pad(hud.best, 4)}</b></div>
        </div>
        <div className="sea__btns">
          <button type="button" className="sea__turn" aria-label={ui.left} {...turn(-1)}>◀</button>
          <button type="button" className="sea__fire" onClick={fire} disabled={!playing}>{ui.fire}</button>
          <button type="button" className="sea__turn" aria-label={ui.right} {...turn(1)}>▶</button>
          <SoundButton channel={ch} label={ui.sound} onChange={(on) => { if (!on) stopAll(); else if (game.current) game.current.resumeSound(); }} />
        </div>
        <p className="sea__keys">
          <span><kbd>←</kbd><kbd>→</kbd>{ui.aimKeys}</span>
          <span><kbd className="kbd--wide">Space</kbd> {ui.fireKey}</span>
          <span className="sea__keys-more">{ui.hold}</span>
        </p>
      </div>
    </section>
  );
};

export default SeaBattle;
