import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { ThemeContext } from "../../context/ThemeProvider";
import SoundButton from "../SoundButton";
import GameBar from "../GameBar";
import DoorLink from "../DoorLink";
import { useMedia } from "../../../helpers/useMedia";
import { EXIT_LABEL, exitOf } from "../../../helpers/rooms";
import { arcade } from "../../utils/arcadeAudio";
import * as snd from "./wolfSound";
import { beat, beatMs, fresh } from "./wolfEngine";
import WolfCase, { TALL, WIDE } from "./WolfCase";
import { Bursts, ClockIcon, Colon, Digit, Eggs, Falling, Hare, Misses, PAPER, Print, Runners, Seg, WolfFigure } from "./wolfArt";

// Електронна гра «Ну, погоди!» («Електроніка ИМ-02»), намальована з нуля в SVG.
// Правила — у wolfEngine.js, графіка екрана — у wolfArt.jsx, корпус — у WolfCase.jsx.
const BEST_KEY = "wolfBest";
const UI = {
  ua: { title: "Ну, погоди!", sub: "Електронна гра часів СРСР: вовк ловить яйця з чотирьох жолобів. Три штрафи, і кінець. Якщо з вікна визирає заєць, розбите яйце коштує лише пів штрафу.", caseTitle: "НУ, ПОГОДИ!", modes: ["гра А", "гра Б", "час"], best: "Рекорд", last: "Рахунок", brand: "ЕЛЕКТРОНІКА", model: "ИМ 02", pos: ["Вгору ліворуч", "Вниз ліворуч", "Вгору праворуч", "Вниз праворуч"], pins: ["Будильник (тиснути скріпкою)", "Скидання (тиснути скріпкою)"], sound: "Звук", keys: "Клавіші: стрілки або WASD, чи одразу кути: Q, Z, E, C. Маленькі заглиблені кнопки тиснуться погнутою скріпкою.", over: "Гру закінчено. Щоб зіграти ще, натисніть «гра А» або «гра Б».", aria: "Екран гри «Ну, погоди!»" },
  ru: { title: "Ну, погоди!", sub: "Электронная игра времён СССР: волк ловит яйца с четырёх желобов. Три штрафа, и конец. Если из окна выглядывает заяц, разбитое яйцо стоит лишь полштрафа.", caseTitle: "НУ, ПОГОДИ!", modes: ["игра А", "игра Б", "время"], best: "Рекорд", last: "Счёт", brand: "ЭЛЕКТРОНИКА", model: "ИМ 02", pos: ["Вверх влево", "Вниз влево", "Вверх вправо", "Вниз вправо"], pins: ["Будильник (нажимать скрепкой)", "Сброс (нажимать скрепкой)"], sound: "Звук", keys: "Клавиши: стрелки или WASD, либо сразу углы: Q, Z, E, C. Маленькие утопленные кнопки нажимаются погнутой скрепкой.", over: "Игра окончена. Чтобы сыграть ещё, нажмите «игра А» или «игра Б».", aria: "Экран игры «Ну, погоди!»" },
  en: { title: "Nu, pogodi!", sub: "A Soviet-era electronic game: the wolf catches eggs from four chutes. Three misses and it is over. While the hare is at the window, a broken egg costs only half a miss.", caseTitle: "NU, POGODI!", modes: ["game A", "game B", "time"], best: "Best", last: "Score", brand: "ELEKTRONIKA", model: "IM 02", pos: ["Up left", "Down left", "Up right", "Down right"], pins: ["Alarm (press with the paperclip)", "Reset (press with the paperclip)"], sound: "Sound", keys: "Keys: arrows or WASD, or the corners directly: Q, Z, E, C. The small recessed buttons are pressed with a bent paperclip.", over: "Game over. Press game A or game B to play again.", aria: "Nu, pogodi! game screen" },
};

// зерно металу й скла: маленька плитка шуму малюється один раз у браузері
let noiseUrl = "";
const makeNoise = () => {
  if (noiseUrl) return noiseUrl;
  const n = 260, c = document.createElement("canvas");
  c.width = n; c.height = n;
  const ctx = c.getContext("2d"), img = ctx.createImageData(n, n);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() + Math.random() - 1;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v > 0 ? 255 : 20;
    img.data[i + 3] = Math.abs(v) * (v > 0 ? 92 : 62);
  }
  ctx.putImageData(img, 0, 0);
  noiseUrl = c.toDataURL("image/png");
  return noiseUrl;
};

// дріт погнутої скріпки: ліворуч розігнутий кінець, яким тиснуть
const CLIP = "M4 22H46Q52 22 55 28.5T65 35H101A12.5 12.5 0 0 0 101 10H70A8.5 8.5 0 0 0 70 27H95";
const CORNER = { KeyQ: 0, KeyZ: 1, KeyE: 2, KeyC: 3 };
const readBest = () => { try { return Number(localStorage.getItem(BEST_KEY) || 0); } catch { return 0; } };
const HOLD = 7000; // скільки після кінця гри на екрані лишаються рахунок і три курчати
const narrow = "(max-width: 640px)";
// телефон на боці: гра займає весь екран
const sideways = "(orientation: landscape) and (max-height: 500px) and (pointer: coarse)";

const Wolf = () => {
  const { language } = useContext(ThemeContext);
  const ui = UI[language] || UI.ua;
  const S = useRef(fresh(null));
  const [s, setS] = useState(S.current);
  const [now, setNow] = useState(() => new Date());
  const [best, setBest] = useState(readBest);
  const [last, setLast] = useState(null);
  const [down, setDown] = useState(null);
  const [all, setAll] = useState(false);
  const [alarm, setAlarm] = useState(0);
  const full = useMedia(sideways);
  const tall = useMedia(narrow) && !full;
  const boxRef = useRef(null);
  const halt = useRef(false); // пауза
  const [paused, setPaused] = useState(false);
  const timer = useRef(null);
  const visible = useRef(false);
  const later = useRef(new Set());
  const noise = useMemo(makeNoise, []);
  const g = tall ? TALL : WIDE;

  const put = useCallback((next) => { S.current = next; setS(next); }, []);
  const after = useCallback((ms, fn) => {
    const id = setTimeout(() => { later.current.delete(id); fn(); }, ms);
    later.current.add(id);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 500);
    const pending = later.current;
    return () => { clearInterval(id); pending.forEach(clearTimeout); };
  }, []);

  // на весь екран: сторінка під грою не гортається, після повороту назад гра лишається перед очима
  useEffect(() => {
    if (!full) return undefined;
    const root = document.documentElement, el = boxRef.current, toy = el.firstElementChild;
    root.classList.add("wolf-full");
    // перший дотик ховає ще й рядок адреси (Android; iPhone цього не дозволяє, там гра просто на все вікно)
    const grow = () => { if (!document.fullscreenElement) root.requestFullscreen?.({ navigationUI: "hide" })?.catch(() => {}); };
    toy.addEventListener("pointerup", grow, { once: true });
    return () => {
      root.classList.remove("wolf-full");
      toy.removeEventListener("pointerup", grow);
      if (document.fullscreenElement) document.exitFullscreen?.()?.catch(() => {});
      requestAnimationFrame(() => { if (el.isConnected) el.scrollIntoView({ block: "center" }); });
    };
  }, [full]);

  const saveBest = useCallback((st) => {
    const total = st.lap ? 999 : st.score;
    setBest((b) => {
      if (total <= b) return b;
      try { localStorage.setItem(BEST_KEY, String(total)); } catch { /* сховище недоступне */ }
      return total;
    });
  }, []);

  // такт гри
  const schedule = useCallback((ms) => {
    clearTimeout(timer.current);
    timer.current = null;
    if (!visible.current || halt.current || S.current.over) return;
    timer.current = setTimeout(() => {
      const [next, event] = beat(S.current);
      put(next);
      if (next.mode && event) {
        if (event === "tick") snd.tick(next.lane);
        else if (event === "catch") snd.catchEgg();
        else if (event === "miss" || event === "half") snd.fall();
        else if (event === "crack") snd.crack();
        else if (event === "run") snd.run();
        else if (event === "clear") snd.bonus();
        else if (event === "lap") snd.lap();
        else if (event === "over") { snd.crack(); snd.over(); saveBest(next); setLast(next.score); }
      }
      schedule(beatMs(next));
    }, ms ?? beatMs(S.current));
  }, [put, saveBest]);

  // пауза, коли гра поза екраном або вкладка прихована
  useEffect(() => {
    let inView = false;
    const upd = () => {
      const v = inView && !document.hidden;
      if (v === visible.current) return;
      visible.current = v;
      if (v) schedule(700); else clearTimeout(timer.current);
    };
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; upd(); }, { threshold: 0.15 });
    io.observe(boxRef.current);
    document.addEventListener("visibilitychange", upd);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", upd); clearTimeout(timer.current); visible.current = false; };
  }, [schedule]);

  // кінець гри: екран завмирає з рахунком і штрафами, потім гра сама повертається до годинника
  useEffect(() => {
    if (!s.over) return undefined;
    const id = setTimeout(() => { put(fresh(null, S.current.pose)); schedule(600); }, HOLD);
    return () => clearTimeout(id);
  }, [s.over, put, schedule]);

  // будильник: заєць дзвонить у дзвіночок
  useEffect(() => {
    if (!alarm) return undefined;
    snd.alarm();
    const id = setTimeout(() => setAlarm((n) => n - 1), 420);
    return () => clearTimeout(id);
  }, [alarm]);

  const flash = (id) => { setDown(id); after(130, () => setDown((d) => (d === id ? null : d))); };

  const setHalt = (v) => {
    halt.current = v; setPaused(v);
    if (v) clearTimeout(timer.current);
    else { arcade.owner = "wolf"; schedule(700); }
  };
  const quit = () => {
    halt.current = false; setPaused(false); setLast(null);
    if (S.current.mode) saveBest(S.current);
    put(fresh(null, S.current.pose));
    schedule(700);
  };

  const start = (mode, id) => {
    halt.current = false; setPaused(false);
    snd.ch.unlock();
    arcade.owner = "wolf";
    flash(id);
    if (S.current.mode) saveBest(S.current);
    setAlarm(0); setAll(false); setLast(null);
    if (mode) snd.start(); else snd.press();
    put(fresh(mode, S.current.pose));
    schedule(700);
  };

  const pin = (i) => {
    snd.ch.unlock();
    if (down === `p${i}`) return;
    halt.current = false; setPaused(false);
    setDown(`p${i}`);
    after(170, snd.pin);
    after(230, () => {
      if (S.current.mode) saveBest(S.current);
      put(fresh(null, S.current.pose));
      if (i === 0) { setAll(false); setAlarm(12); schedule(900); }
      else { setAlarm(0); setAll(true); clearTimeout(timer.current); after(1600, () => { setAll(false); schedule(500); }); }
    });
    after(640, () => setDown((d) => (d === `p${i}` ? null : d)));
  };

  const setPose = useCallback((pose) => {
    const st = S.current;
    if (!st.mode || st.over || halt.current || st.dying || st.pose === pose) return;
    snd.move();
    put({ ...st, pose });
  }, [put]);

  useEffect(() => {
    const onKey = (e) => {
      const st = S.current;
      if (!st.mode || st.over || halt.current || !visible.current || arcade.owner !== "wolf" || e.ctrlKey || e.metaKey || e.altKey) return;
      let side = st.pose < 2 ? 0 : 1, low = st.pose % 2;
      if (e.code in CORNER) { side = CORNER[e.code] < 2 ? 0 : 1; low = CORNER[e.code] % 2; }
      else if (e.code === "ArrowLeft" || e.code === "KeyA") side = 0;
      else if (e.code === "ArrowRight" || e.code === "KeyD") side = 1;
      else if (e.code === "ArrowUp" || e.code === "KeyW") low = 0;
      else if (e.code === "ArrowDown" || e.code === "KeyS") low = 1;
      else return;
      e.preventDefault();
      const pose = side * 2 + low;
      setPose(pose);
      setDown(`r${pose}`);
    };
    const onUp = () => setDown((d) => (d && d[0] === "r" ? null : d));
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onUp);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("keyup", onUp); window.removeEventListener("pointerup", onUp); window.removeEventListener("pointercancel", onUp); };
  }, [setPose]);

  const exit = exitOf("/game/wolf"), lang = (language || "ua").slice(0, 2);
  const playing = !!s.mode;
  const h12 = now.getHours() % 12 || 12, mm = now.getMinutes();
  const num = playing ? String(s.score).padStart(4, " ") : String(h12).padStart(2, " ") + String(mm).padStart(2, "0");
  const digits = [...num].map((c) => (c === " " ? null : Number(c)));
  const half = now.getMilliseconds() < 500;
  const box = (x, y, w, h) => ({ left: `${((x - w / 2) / g.w) * 100}%`, top: `${((y - h / 2) / g.h) * 100}%`, width: `${(w / g.w) * 100}%`, height: `${(h / g.h) * 100}%` });
  const [lx, ly, lw, lh] = g.lcd;
  const modeH = g === TALL ? 74 : 62;

  return (
    <section className="wolf" aria-label={ui.title}>
      <h2 className="wolf__title">{ui.title}</h2>
      <p className="wolf__sub">{ui.sub}</p>
      <GameBar owner="wolf" playing={playing && !s.over} paused={paused} box={boxRef} onPause={() => setHalt(true)} onResume={() => setHalt(false)} onExit={quit} />
      <div ref={boxRef} className={full ? "im_full" : undefined}>
      <div className={tall ? "im im--tall" : "im"} style={{ aspectRatio: `${g.w} / ${g.h}` }}>
        <WolfCase g={g} noise={noise} ui={ui} down={down} />
        <svg className="im__lcd" style={box(lx + lw / 2, ly + lh / 2, lw, lh)} viewBox="0 0 1000 590" preserveAspectRatio="none" role="img" aria-label={ui.aria}>
          <defs>
            <pattern id="wlNoise" width="230" height="230" patternUnits="userSpaceOnUse"><image href={noise} width="230" height="230" opacity=".5" /></pattern>
            <linearGradient id="wlShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity=".34" /><stop offset=".05" stopColor="#000" stopOpacity=".1" /><stop offset=".5" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#fff" stopOpacity=".05" /></linearGradient>
          </defs>
          <rect width="1000" height="590" fill={PAPER} />
          <Print />
          <Hare on={s.hare > 0 || alarm > 0} ring={alarm > 0 && alarm % 2 === 0} bell={alarm > 0} all={all} />
          <ClockIcon on={all || !playing} />
          <Digit x={497} keys="bc" d={digits[0]} all={all} />
          <Digit x={578} d={digits[1]} all={all} />
          <Colon on={all || (!playing && half)} />
          <Digit x={690} d={digits[2]} all={all} />
          <Digit x={772} d={digits[3]} all={all} />
          <Misses miss={s.clear ? (s.clear.left % 2 ? 0 : s.clear.miss) : s.miss} blink={half || s.over || !!s.clear} all={all} />
          <Eggs eggs={s.eggs} all={all} />
          <Runners ground={s.ground} all={all} />
          <Bursts ground={s.ground} all={all} />
          <WolfFigure pose={s.pose} all={all} />
          <Falling ground={s.ground} />
          <Seg on={all || s.mode === "A"}><text x="13" y="578" className="wtext">{ui.modes[0].toUpperCase()}</text></Seg>
          <Seg on={all || s.mode === "B"}><text x="968" y="578" textAnchor="end" className="wtext">{ui.modes[1].toUpperCase()}</text></Seg>
          <rect width="1000" height="590" fill="url(#wlNoise)" /><rect width="1000" height="590" fill="url(#wlShade)" />
        </svg>
        {g.round.map(([x, y], i) => (
          <button key={i} type="button" className="im__hit im__hit--round" style={box(x, y, g.well * 2.3, g.well * 2.3)} aria-label={ui.pos[i]}
            onPointerDown={(e) => { e.preventDefault(); snd.ch.unlock(); arcade.owner = "wolf"; if (halt.current) setHalt(false); setDown(`r${i}`); setPose(i); }}
            onClick={(e) => { if (!e.detail) { flash(`r${i}`); setPose(i); } }}
            onContextMenu={(e) => e.preventDefault()} />
        ))}
        {g.modes.map(([x, y], i) => (
          <button key={i} type="button" className="im__hit" style={box(x, y + 8, 64, modeH)} aria-label={ui.modes[i]} onClick={() => start(["A", "B", null][i], `m${i}`)} />
        ))}
        {g.pins.map(([x, y], i) => (
          <button key={i} type="button" className={`im__hit im__hit--pin${down === `p${i}` ? " is-pressed" : ""}`} style={box(x, y, 44, 44)} aria-label={ui.pins[i]} title={ui.pins[i]} onClick={() => pin(i)}>
            <svg className="impin__clip" viewBox="0 0 120 44" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={CLIP} stroke="#2b3238" strokeWidth="8" /><path d={CLIP} stroke="#9aa4ad" strokeWidth="6" /><path d={CLIP} stroke="#f3f6f8" strokeWidth="1.8" transform="translate(0 -1.2)" />
            </svg>
          </button>
        ))}
      </div>
      <div className="im__foot">
        {last !== null && <span className="im__best">{ui.last}: <b>{String(last).padStart(3, "0")}</b></span>}
        <span className="im__best">{ui.best}: <b>{String(best).padStart(3, "0")}</b></span>
        <SoundButton channel={snd.ch} label={ui.sound} />
      </div>
      {full && !(playing && !s.over) && (
        <div className="im_full__exit">
          <DoorLink back to={exit.to} uid="wf" label="[EXIT]" title={exit.title[lang] || exit.title.ua}><span>{EXIT_LABEL[lang] || EXIT_LABEL.ua}</span></DoorLink>
        </div>
      )}
      </div>
      <p className="wcase__keys" aria-live="polite">{last !== null ? ui.over : ui.keys}</p>
    </section>
  );
};

export default Wolf;
