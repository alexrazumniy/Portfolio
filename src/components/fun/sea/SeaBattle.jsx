import { useContext, useEffect, useRef, useState } from "react";
import { ThemeContext } from "../../context/ThemeProvider";
import { createGame } from "./seaEngine";
import * as snd from "./seaSound";
import SoundButton from "../SoundButton";
import GameBar from "../GameBar";
import { drawHelm } from "./seaHelm";
import { Bearing, Gauge, Marquee, Star } from "./SeaArt";

const { ch } = snd;

const UI = {
  ua: {
    title: "Морський бій", sub: "Автомат із 1970-х. Повертайте перископ і пускайте торпеду: вона пливе дві з половиною секунди, тож цільтеся на корпус попереду корабля.",
    sign: "МОРСЬКИЙ БІЙ", score: "Очки", best: "Рекорд", left: "Повернути перископ ліворуч", right: "Повернути перископ праворуч", shots: "Випущено торпед", hitsCount: "Влучань",
    hint: "Десять торпед. Усі в ціль — призова гра.", coin: "Киньте монету", kop: "15 КОП", aimKeys: "перископ", fireKey: "пуск", hold: "Shift — швидше", touch: "Проведіть по вікну, щоб повернути. Торкніться — пуск.",
    fire: "ПУСК", torpedoed: "ТОРПЕДОВАНО", over: "Кінець гри", again: "Ще раз", record: "Новий рекорд!", game: "ГРА", bonus: "ПРИЗОВА ГРА",
    aria: "Вікно перископа, гра «Морський бій»", sound: "Звук", nogl: "Для цієї гри потрібен WebGL, а в цьому браузері його вимкнено.",
  },
  ru: {
    title: "Морской бой", sub: "Автомат из 1970-х. Поворачивайте перископ и пускайте торпеду: она плывёт две с половиной секунды, так что цельтесь на корпус впереди корабля.",
    sign: "МОРСКОЙ БОЙ", score: "Очки", best: "Рекорд", left: "Повернуть перископ влево", right: "Повернуть перископ вправо", shots: "Выпущено торпед", hitsCount: "Попаданий",
    hint: "Десять торпед. Все в цель — призовая игра.", coin: "Бросьте монету", kop: "15 КОП", aimKeys: "перископ", fireKey: "пуск", hold: "Shift — быстрее", touch: "Проведите по окну, чтобы повернуть. Коснитесь — пуск.",
    fire: "ПУСК", torpedoed: "ТОРПЕДИРОВАНО", over: "Конец игры", again: "Ещё раз", record: "Новый рекорд!", game: "ИГРА", bonus: "ПРИЗОВАЯ ИГРА",
    aria: "Окно перископа, игра «Морской бой»", sound: "Звук", nogl: "Для этой игры нужен WebGL, а в этом браузере он выключен.",
  },
  en: {
    title: "Sea Battle", sub: "A 1970s arcade machine. Turn the periscope and launch a torpedo: it runs for two and a half seconds, so aim one hull ahead of the ship.",
    sign: "SEA BATTLE", score: "Score", best: "Best", left: "Turn the periscope left", right: "Turn the periscope right", shots: "Torpedoes fired", hitsCount: "Hits",
    hint: "Ten torpedoes. Hit with all of them for a bonus game.", coin: "Insert coin", kop: "15 KOP", aimKeys: "periscope", fireKey: "fire", hold: "Shift — faster", touch: "Swipe the window to turn. Tap to fire.",
    fire: "FIRE", torpedoed: "TORPEDOED", over: "Game over", again: "Play again", record: "New record!", game: "GAME", bonus: "BONUS GAME",
    aria: "Periscope window, Sea Battle game", sound: "Sound", nogl: "This game needs WebGL, which is turned off in this browser.",
  },
};

const pad = (n) => String(n).padStart(3, "0");
const COIN_MS = 900;
// телефон: тривимірну сцену створюємо лише після монети, щоб прокрутка сторінки не чекала на відеокарту
const LATE = window.matchMedia("(hover: none) and (pointer: coarse)").matches;

const SeaBattle = () => {
  const { language } = useContext(ThemeContext);
  const ui = UI[language] || UI.ua;
  const labels = useRef(null);
  labels.current = [ui.game, ui.bonus];
  const canvasRef = useRef(null);
  const game = useRef(null);
  const coinTimer = useRef(0);
  const cab = useRef(null);
  const helm = useRef(null);
  const knob = useRef({}); // стан намальованої кнопки «Пуск»
  const n1 = useRef(null), n2 = useRef(null), n3 = useRef(null), n4 = useRef(null), marker = useRef(null);
  const [hud, setHud] = useState({ state: "idle", score: 0, ammo: 10, kills: 0, log: [], best: 0 });
  const [over, setOver] = useState(null);
  const [coin, setCoin] = useState(false);
  const [broken, setBroken] = useState(false);

  // монета падає в щілину, і лише тоді в ящику вмикається світло
  const start = () => {
    if (coinTimer.current || (!game.current && !LATE)) return;
    ch.unlock();
    snd.coin();
    setCoin(true);
    coinTimer.current = setTimeout(() => {
      coinTimer.current = 0;
      setCoin(false); setOver(null);
      if (!game.current && !boot.current()) return;
      game.current.start();
      canvasRef.current.focus({ preventScroll: true });
    }, COIN_MS);
  };
  const startRef = useRef(start);
  startRef.current = start;

  const boot = useRef(null);
  boot.current = () => {
    const needle = (ref, f) => ref.current && ref.current.setAttribute("transform", `rotate(${(-120 + 240 * f).toFixed(1)})`);
    let g = null;
    try {
      g = createGame(canvasRef.current, {
        onHud: setHud,
        onOver: setOver,
        onStartKey: () => startRef.current(),
        onFrame: ({ yaw, turn, run, lamp, spin }) => {
          if (helm.current) drawHelm(helm.current, yaw, turn, { ...knob.current, press: knob.current.press || (run > 0 && run < 0.07) });
          if (marker.current) marker.current.setAttribute("transform", `translate(${(80 + yaw * 58).toFixed(1)} 0)`);
          needle(n1, spin); needle(n2, lamp * 0.8); needle(n3, run); needle(n4, 0.5 + yaw * 0.5);
        },
      }, labels.current);
    } catch (e) { console.error(e); }
    if (!g) { setBroken(true); return false; }
    game.current = g;
    canvasRef.current.__game = g; // для автотестів
    if (document.fonts) document.fonts.load('600 60px "Oswald"', "ГРА").then(() => game.current && game.current.relabel(labels.current)).catch(() => {});
    return true;
  };
  useEffect(() => {
    if (LATE) drawHelm(helm.current, 0, 0, knob.current); else boot.current();
    return () => { clearTimeout(coinTimer.current); coinTimer.current = 0; if (game.current) game.current.destroy(); game.current = null; };
  }, []);
  useEffect(() => { if (game.current) game.current.relabel([ui.game, ui.bonus]); }, [ui.game, ui.bonus]);

  const fire = () => { ch.unlock(); if (game.current) game.current.fire(); };
  const grip = (dir) => {
    const set = (on) => () => game.current && game.current.hold(dir, on);
    return {
      // мишею чи пальцем фокус не забираємо, щоб пробіл і далі пускав торпеду
      onMouseDown: (e) => e.preventDefault(),
      onPointerDown: (e) => { ch.unlock(); e.currentTarget.setPointerCapture(e.pointerId); set(true)(); },
      onPointerUp: set(false), onPointerCancel: set(false), onLostPointerCapture: set(false), onContextMenu: (e) => e.preventDefault(),
      onKeyDown: (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); set(true)(); } },
      onKeyUp: set(false), onBlur: set(false),
    };
  };
  const playing = hud.state === "play";
  knob.current.label = ui.fire; knob.current.off = !playing || !!hud.paused;
  // на телефоні до монети сцени ще немає, тож напис оновлюємо самі, зокрема коли довантажиться шрифт
  useEffect(() => {
    const redraw = () => { if (!game.current && helm.current) { helm.current.__key = ""; drawHelm(helm.current, 0, 0, knob.current); } };
    redraw();
    if (document.fonts) document.fonts.load('600 14px "Oswald"', ui.fire).then(() => { if (helm.current) helm.current.__key = ""; redraw(); }).catch(() => {});
  }, [ui.fire]);
  const push = (on) => () => { knob.current.press = on; };
  // вихід діє і поки монета ще падає
  const quit = () => {
    clearTimeout(coinTimer.current); coinTimer.current = 0;
    setCoin(false); setOver(null);
    if (game.current) game.current.quit();
  };
  const count = hud.bonus ? 13 : 10;
  const shot = hud.log.length + (hud.run ? 1 : 0);

  return (
    <section className="sea" aria-label={ui.title}>
      <h2 className="sea__title">{ui.title}</h2>
      <p className="sea__sub">{ui.sub}</p>
      <GameBar owner="sea" playing={playing} paused={!!hud.paused} box={cab} onPause={() => game.current.pause()} onResume={() => game.current.resume()} onExit={quit} />
      <div className={`sea__cab${playing ? " is-play" : ""}${hud.paused ? " is-paused" : ""}`} ref={cab}>
        <div className="sea__top"><Marquee title={ui.sign} shotLabel={ui.fire} shot={Math.min(10, shot)} hit={hud.hit} /></div>

        <div className="sea__mask">
          <div className={`sea__row${hud.bonus ? " is-bonus" : ""}`} role="img" aria-label={`${ui.shots}: ${shot}`}>
            <span className={`sea__neon${hud.run ? " is-on" : ""}`}>{ui.fire}</span>
            {Array.from({ length: count }, (_, n) => (
              <i key={n} className={`sea__no${n < hud.log.length ? (hud.log[n] ? " is-hit" : " is-miss") : n === hud.log.length && playing ? " is-next" : ""}`}>{n + 1}</i>
            ))}
          </div>
          <div className="sea__lens">
            <canvas ref={canvasRef} className="sea__canvas" tabIndex={0} role="application" aria-label={ui.aria} />
            {/* нитки й шкала прицілу нанесені на скло окуляра, тому не рухаються */}
            <svg className="sea__sight" viewBox="0 10 520 280" aria-hidden="true">
              <path d="M162 0V300M358 0V300" stroke="#050b0c" strokeWidth="1.6" opacity="0.75" />
              <path d={`M180 216H340${Array.from({ length: 17 }, (_, n) => `M${180 + n * 10} ${n % 4 ? 212 : 209}V${n % 4 ? 220 : 223}`).join("")}`} stroke="#060d0e" strokeWidth="1.5" />
              <path d="M260 186V230" stroke="#060d0e" strokeWidth="2.6" /><path d="M253 230h14" stroke="#060d0e" strokeWidth="2.6" />
            </svg>
            {broken && <div className="sea__overlay"><span className="sea__hint is-always">{ui.nogl}</span></div>}
            {!broken && !playing && (
              <div className={`sea__overlay${coin ? " is-leaving" : ""}`} role={over ? "status" : undefined}>
                <b className="sea__big">{over ? ui.over : ui.sign}</b>
                {over ? <span className="sea__res">{ui.score}: <em>{over.score}</em> · {ui.hitsCount}: <em>{over.kills}</em>/{over.shots}</span> : <span className="sea__hint">{ui.hint}</span>}
                {over && over.record && <i className="sea__rec">★ {ui.record}</i>}
                <button type="button" className="sea__go" onClick={start} disabled={coin}>{over ? ui.again : ui.coin}</button>
              </div>
            )}
          </div>
          <div className={`sea__torp${hud.hit ? " is-on" : ""}`} role="img" aria-label={`${ui.hitsCount}: ${hud.kills}`}>
            <i className={`sea__no${hud.kills ? " is-hit" : ""}`}>{hud.kills}</i><span className={`sea__neon${hud.hit ? " is-on" : ""}`}>{ui.torpedoed}</span>
          </div>
        </div>

        <div className="sea__dash">
          <Gauge needle={n1} color="#22b866" /><Gauge needle={n2} color="#22b866" className="sea__gauge--opt" />
          <Bearing marker={marker} />
          <Gauge needle={n3} color="#e2382b" /><Gauge needle={n4} color="#e2382b" className="sea__gauge--opt" />
        </div>
        <div className="sea__helm">
          <canvas ref={helm} className="sea__scope" aria-hidden="true" />
          <button type="button" className="sea__grip sea__grip--l" aria-label={ui.left} {...grip(-1)} />
          <button type="button" className="sea__fire" onPointerDown={push(true)} onPointerUp={push(false)} onPointerLeave={push(false)} onPointerCancel={push(false)} onClick={fire} disabled={!playing || hud.paused}>{ui.fire}</button>
          <button type="button" className="sea__grip sea__grip--r" aria-label={ui.right} {...grip(1)} />
        </div>

        <div className="sea__door">
          <div className="sea__scores">
            <div className="sea__disp"><span>{ui.score}</span><b>{pad(hud.score)}</b></div>
            <div className={`sea__disp sea__disp--hi${hud.newBest ? " is-new" : ""}`}><span>{ui.best}</span><b>{pad(hud.best)}</b></div>
          </div>
          <Star />
          <div className="sea__right">
            <button type="button" className={`sea__slot${coin ? " is-drop" : ""}`} onClick={start} disabled={playing || coin || broken} aria-label={`${ui.coin}, ${ui.kop}`}>
              <i className="sea__coin" aria-hidden="true">15</i><i className="sea__slit" aria-hidden="true" /><span>{ui.kop}</span>
            </button>
            <SoundButton channel={ch} label={ui.sound} onChange={(on) => { if (!on) snd.stopAll(); else if (game.current) game.current.resumeSound(); if (playing) canvasRef.current.focus({ preventScroll: true }); }} />
          </div>
        </div>
      </div>
      <p className="sea__keys">
        <span><kbd>←</kbd><kbd>→</kbd>{ui.aimKeys}</span>
        <span><kbd className="kbd--wide">Space</kbd> {ui.fireKey}</span>
        <span className="sea__keys-more">{ui.hold}</span>
      </p>
      <p className="sea__touch">{ui.touch}</p>
    </section>
  );
};

export default SeaBattle;
