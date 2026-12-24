import { useContext, useEffect, useReducer, useRef } from "react";
import { ThemeContext } from "../../context/ThemeProvider";
import SoundButton from "../SoundButton";
import { arcade } from "../../utils/arcadeAudio";
import * as snd from "./wolfSound";

// Електронна гра «Ну, погоди!» («Електроніка ІМ-02»), намальована з нуля в SVG/CSS.
// Вовк ловить яйця в одному з чотирьох положень; три промахи — кінець. Кнопки GAME A / GAME B / TIME
// на корпусі — заглиблені, тиснуть їх лише голкою (курсор-голка, анімація, звук).
const BEST_KEY = "wolfBest";
const UI = {
  ua: { title: "Ну, погоди!", sub: "Електронна гра часів СРСР: вовк ловить яйця з чотирьох лотків. Три розбитих — і кінець. Кнопки режимів тисніть лише голкою.", a: "ГРА А", b: "ГРА Б", time: "ЧАС", best: "Рекорд", brand: "ЕЛЕКТРОНІКА", model: "ІМ 02", lu: "Вгору ліворуч", ld: "Вниз ліворуч", ru: "Вгору праворуч", rd: "Вниз праворуч", sound: "Звук", keys: "Стрілки або WASD — положення вовка. Кнопки режимів тисніть голкою (курсор-голка).", hint: "Тисніть голкою", aria: "Екран гри «Ну, погоди!»" },
  ru: { title: "Ну, погоди!", sub: "Электронная игра времён СССР: волк ловит яйца с четырёх лотков. Три разбитых — и конец. Кнопки режимов нажимаются только иголкой.", a: "ИГРА А", b: "ИГРА Б", time: "ВРЕМЯ", best: "Рекорд", brand: "ЭЛЕКТРОНИКА", model: "ИМ 02", lu: "Вверх влево", ld: "Вниз влево", ru: "Вверх вправо", rd: "Вниз вправо", sound: "Звук", keys: "Стрелки или WASD — положение волка. Кнопки режимов жмите иголкой (курсор-иголка).", hint: "Жмите иголкой", aria: "Экран игры «Ну, погоди!»" },
  en: { title: "Nu, pogodi!", sub: "A Soviet-era electronic game: the wolf catches eggs from four chutes. Three broken eggs and it is over. The mode buttons can only be pressed with a needle.", a: "GAME A", b: "GAME B", time: "TIME", best: "Best", brand: "ELEKTRONIKA", model: "IM 02", lu: "Up left", ld: "Down left", ru: "Up right", rd: "Down right", sound: "Sound", keys: "Arrows or WASD move the wolf. Press the mode buttons with the needle cursor.", hint: "Press with the needle", aria: "Nu, pogodi! game screen" },
};

// екран 440×240 (як на ИМ-02). Шляхи яєць: 0 ЛВ, 1 ЛН, 2 ПВ, 3 ПН
const VW = 440, VH = 240;
const CH = [
  { a: [36, 72], b: [128, 102] },
  { a: [36, 132], b: [128, 162] },
  { a: [404, 72], b: [312, 102] },
  { a: [404, 132], b: [312, 162] },
];
// де кошик вовка (у координатах екрана) для кожної пози
const BASKET = [[134, 108], [134, 168], [306, 108], [306, 168]];
const eggPos = (c, k) => {
  const t = 0.06 + 0.2 * k;
  return [CH[c].a[0] + (CH[c].b[0] - CH[c].a[0]) * t, CH[c].a[1] + (CH[c].b[1] - CH[c].a[1]) * t - 5.5];
};

const SEG = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg" };
const Digit = ({ x, y, d, w = 14, h = 25, th = 3.2 }) => {
  const on = d === null || d === undefined ? "" : SEG[d];
  const hw = h / 2;
  const segs = {
    a: `M${x + th * 0.6},${y} L${x + w - th * 0.6},${y} L${x + w - th * 1.4},${y + th} L${x + th * 1.4},${y + th}Z`,
    g: `M${x + th * 0.6},${y + hw} L${x + th * 1.4},${y + hw - th / 2} L${x + w - th * 1.4},${y + hw - th / 2} L${x + w - th * 0.6},${y + hw} L${x + w - th * 1.4},${y + hw + th / 2} L${x + th * 1.4},${y + hw + th / 2}Z`,
    d: `M${x + th * 0.6},${y + h} L${x + w - th * 0.6},${y + h} L${x + w - th * 1.4},${y + h - th} L${x + th * 1.4},${y + h - th}Z`,
    f: `M${x},${y + th * 0.6} L${x + th},${y + th * 1.4} L${x + th},${y + hw - th * 0.7} L${x},${y + hw - th * 0.1}Z`,
    b: `M${x + w},${y + th * 0.6} L${x + w - th},${y + th * 1.4} L${x + w - th},${y + hw - th * 0.7} L${x + w},${y + hw - th * 0.1}Z`,
    e: `M${x},${y + h - th * 0.6} L${x + th},${y + h - th * 1.4} L${x + th},${y + hw + th * 0.7} L${x},${y + hw + th * 0.1}Z`,
    c: `M${x + w},${y + h - th * 0.6} L${x + w - th},${y + h - th * 1.4} L${x + w - th},${y + hw + th * 0.7} L${x + w},${y + hw + th * 0.1}Z`,
  };
  return <g>{Object.keys(segs).map((k) => <path key={k} d={segs[k]} className={on.includes(k) ? "wlcd on" : "wlcd"} />)}</g>;
};

const Egg = ({ x, y, rot = 0 }) => <ellipse cx={x} cy={y} rx="3.8" ry="5.1" transform={`rotate(${rot} ${x} ${y})`} className="wlcd on" />;

const Hen = ({ x, y, flip, wing }) => (
  <g className="wlcd on" transform={`translate(${x} ${y}) scale(${flip ? -0.85 : 0.85} 0.85)`}>
    <ellipse cx="0" cy="0" rx="11" ry="8" />
    <circle cx="-10" cy="-8" r="5" />
    <path d="M-15 -8 L-21 -6 L-15 -5Z" />
    <path d="M-11 -13 q2 -4 4 0 q2 -3 3 1Z" />
    <path d="M9 -2 L19 -9 L16 0 L20 4 L9 4Z" />
    <path d={wing ? "M-2 -2 L6 -14 L9 -3Z" : "M-2 0 L7 6 L2 8Z"} />
    <path d="M-3 8 v6 M3 8 v6" strokeWidth="2" stroke="currentColor" />
  </g>
);
const HenGhost = ({ x, y, flip }) => (
  <g className="wlcd" transform={`translate(${x} ${y}) scale(${flip ? -0.85 : 0.85} 0.85)`}>
    <ellipse cx="0" cy="0" rx="11" ry="8" /><circle cx="-10" cy="-8" r="5" /><path d="M9 -2 L19 -9 L16 0 L20 4 L9 4Z" />
  </g>
);
const Chick = ({ x, y, flip, on = true }) => (
  <g className={on ? "wlcd on" : "wlcd"} transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
    <circle cx="0" cy="0" r="4.6" /><circle cx="-5" cy="-3.4" r="3" /><path d="M-7.6 -3.4 L-11 -2.6 L-7.6 -1.8Z" />
    <path d="M-1.6 4 v3.4 M1.6 4 v3.4" stroke="currentColor" strokeWidth="1.4" />
  </g>
);
const Burst = ({ x, y, on }) => (
  <g className={on ? "wlcd on" : "wlcd"} transform={`translate(${x} ${y})`}>
    <path d="M0 -13 L3 -6 L10 -9 L7 -2 L14 1 L7 4 L10 11 L3 7 L0 14 L-3 7 L-10 11 L-7 4 L-14 1 L-7 -2 L-10 -9 L-3 -6Z" />
    <path d="M-17 11 q4 -8 9 -2 l-2 3 l-3 -1 l-2 3Z M9 12 q4 -7 9 -1 l-3 3 l-3 -2 l-1 3Z" />
  </g>
);
const ClockIcon = ({ on }) => (
  <g className={on ? "wlcd on" : "wlcd"} transform="translate(152 10)">
    <rect x="0" y="0" width="20" height="25" rx="3" fill="none" stroke="currentColor" strokeWidth="2.2" />
    <path d="M10 5 V13 L15 16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
  </g>
);

// вовк: силует; поза = side*2 + (0 вгорі / 1 внизу)
const WOLF_S = 0.8, WOLF_TX = 10, WOLF_TY = 8.6;
const WolfPose = ({ pose, on }) => {
  const side = pose < 2 ? 0 : 1;
  const [sx, sy] = BASKET[pose];
  const x = side ? VW - sx : sx; // у дзеркальній позі рахуємо від лівого боку
  const bx = (x - WOLF_TX) / WOLF_S, by = (sy - WOLF_TY) / WOLF_S;
  return (
    <g className={on ? "wlcd on" : "wlcd"} transform={side ? `translate(${VW} 0) scale(-1 1)` : undefined}>
      <g transform={`translate(${WOLF_TX} ${WOLF_TY}) scale(${WOLF_S})`}><WolfBody bx={bx} by={by} /></g>
    </g>
  );
};
const WolfBody = ({ bx, by }) => (
  <g>
    <rect x="185" y="205" width="12" height="46" rx="3" /><rect x="203" y="205" width="12" height="46" rx="3" />
    <ellipse cx="187" cy="253" rx="11" ry="5.5" /><ellipse cx="213" cy="253" rx="11" ry="5.5" />
    <path d="M181 152 q19 -8 38 0 l4 56 h-46Z" />
    <path d="M219 196 q18 4 22 -14 q-8 6 -20 2Z" />
    <path d={`M193 160 L${bx + 8} ${by + 8}`} stroke="currentColor" strokeWidth="9" strokeLinecap="round" fill="none" />
    <path d="M207 164 q8 14 4 28" stroke="currentColor" strokeWidth="8" strokeLinecap="round" fill="none" />
    <path d={`M${bx - 15} ${by - 2} h30 l-4 14 q-11 5 -22 0Z`} />
    <path d={`M${bx - 13} ${by - 2} q13 -17 26 0`} stroke="currentColor" strokeWidth="2.4" fill="none" />
    <circle cx="201" cy="131" r="19" />
    <path d="M186 119 L181 95 L197 112Z" /><path d="M216 119 L222 95 L206 112Z" />
    <path d="M200 138 q-20 -4 -29 4 q6 11 28 8Z" />
    <circle cx="172" cy="141" r="2.6" className="wnose" />
    <ellipse cx="195" cy="127" rx="4.4" ry="4" className="weye" /><circle cx="194" cy="127.5" r="1.8" className="wpupil" />
    <path d="M184 118 q9 -7 18 -2" stroke="currentColor" strokeWidth="2.4" fill="none" />
    <path d="M197 150 l3 -3 l3 3 l3 -3 l3 3" className="wteeth" />
  </g>
);

// друкований фон екрана (як на корпусі ИМ-02): сіре тло, чорна графіка, червоні жолоби, зелена трава
const Hare = () => (
  <g stroke="#1c1c1c" strokeWidth="1.2" fill="#d8dbd0" strokeLinejoin="round">
    <ellipse cx="64" cy="30" rx="6" ry="13" transform="rotate(-18 64 30)" /><ellipse cx="78" cy="28" rx="5.4" ry="12" transform="rotate(14 78 28)" />
    <ellipse cx="71" cy="44" rx="12" ry="10" />
    <circle cx="67" cy="42" r="1.4" fill="#1c1c1c" /><circle cx="76" cy="42" r="1.4" fill="#1c1c1c" />
    <path d="M70 46 l2 2 l2 -2" fill="none" /><path d="M60 46 h-8 M60 49 l-8 3 M82 46 h8 M82 49 l8 3" fill="none" />
  </g>
);
const BG = () => (
  <g>
    <defs>
      <radialGradient id="wLcd" cx="0.5" cy="0.45" r="0.75"><stop offset="0" stopColor="#cdd0c4" /><stop offset="1" stopColor="#b4b8ab" /></radialGradient>
    </defs>
    <rect width={VW} height={VH} fill="url(#wLcd)" />
    {/* будиночок зайця */}
    <g><path d="M4 38 L36 10 L52 22 L52 38Z" fill="#c1432d" stroke="#1c1c1c" strokeWidth="1.2" /><path d="M10 38 L36 16" stroke="#1c1c1c" strokeWidth="1" /><rect x="14" y="38" width="40" height="6" fill="#8a8d80" stroke="#1c1c1c" strokeWidth="1" /></g>
    <Hare />
    {/* трава в нижніх кутах */}
    <g fill="#2f8b5d" stroke="#1c1c1c" strokeWidth="0.8"><path d="M0 200 h58 v18 h-58Z" /><path d="M440 200 h-58 v18 h58Z" /></g>
    <g stroke="#1c1c1c" strokeWidth="0.8" fill="none"><path d="M6 200 v18 M16 200 v18 M26 200 v18 M36 200 v18 M46 200 v18 M434 200 v18 M424 200 v18 M414 200 v18 M404 200 v18 M394 200 v18" /></g>
    {/* жолоби-перила */}
    {[0, 1, 2, 3].map((c) => {
      const L = CH[c];
      const left = c < 2;
      return (
        <g key={c} stroke="#c1432d" strokeWidth="2" fill="none" strokeLinecap="round">
          <path d={`M${L.a[0]} ${L.a[1] + 3} L${L.b[0]} ${L.b[1] + 3}`} />
          <path d={`M${L.a[0]} ${L.a[1] + 8} L${L.b[0]} ${L.b[1] + 8}`} />
          {[0.15, 0.4, 0.65, 0.9].map((t, i) => {
            const x = L.a[0] + (L.b[0] - L.a[0]) * t, y = L.a[1] + (L.b[1] - L.a[1]) * t;
            return <path key={i} d={`M${x} ${y + 3} v${22 - i * 3}`} strokeWidth="1.5" />;
          })}
          <path d={`M${left ? 0 : VW} ${L.a[1] + 3} L${L.a[0]} ${L.a[1] + 3}`} strokeWidth="2.4" />
        </g>
      );
    })}
  </g>
);

const initial = () => ({ mode: null, score: 0, miss: 0, eggs: [[], [], [], []], pose: 0, laid: -1, ground: null, over: false, flash: 0, tickFlip: false, colon: true, hh: 0, mm: 0, bonus: 0 });

const reducer = (s, a) => ({ ...s, ...a });

const Wolf = () => {
  const { language } = useContext(ThemeContext);
  const ui = UI[language] || UI.ua;
  const [s, dispatch] = useReducer(reducer, null, initial);
  const S = useRef(initial());
  const rootRef = useRef(null);
  const timers = useRef({});
  const best = useRef(0);
  const pinState = useRef({});
  const [, force] = useReducer((x) => x + 1, 0);
  const sync = (patch) => { Object.assign(S.current, patch); dispatch(patch); };

  useEffect(() => { try { best.current = Number(localStorage.getItem(BEST_KEY) || 0); } catch { /* ignore */ } force(); }, []);

  // годинник
  useEffect(() => {
    const upd = () => {
      const d = new Date();
      const patch = { hh: d.getHours(), mm: d.getMinutes(), colon: d.getSeconds() % 2 === 0 };
      Object.assign(S.current, patch); dispatch(patch);
    };
    upd();
    const id = setInterval(upd, 1000);
    return () => clearInterval(id);
  }, []);

  const clearTimers = () => { Object.values(timers.current).forEach((t) => clearTimeout(t)); timers.current = {}; };

  const period = () => {
    const st = S.current;
    const base = st.mode === "B" ? 0.72 : 0.95;
    return Math.max(0.32, base * Math.pow(0.96, Math.floor(st.score / 10))) * 1000;
  };

  const tick = () => {
    const st = S.current;
    if (!st.mode || st.over) return;
    let { score, miss } = st;
    const eggs = st.eggs.map((a) => a.map((k) => k + 1));
    let ground = null;
    let bonus = st.bonus > 0 ? st.bonus - 1 : 0;
    let caught = false, missed = false;
    for (let c = 0; c < 4; c++) {
      if (eggs[c].includes(5)) {
        eggs[c] = eggs[c].filter((k) => k !== 5);
        if (st.pose === c) { score++; caught = true; } else { miss++; missed = true; ground = { side: c < 2 ? 0 : 1, t: 2 }; }
      }
    }
    if (st.ground && !ground) { ground = st.ground.t > 1 ? { ...st.ground, t: st.ground.t - 1 } : null; }
    // нова яйце
    const active = st.mode === "B" ? [0, 1, 2, 3] : [0, 1, 2];
    const p = st.mode === "B" ? 0.78 : 0.58;
    let laid = -1;
    if (Math.random() < p) {
      const free = active.filter((c) => !eggs[c].some((k) => k < 2));
      if (free.length) { laid = free[Math.floor(Math.random() * free.length)]; eggs[laid].push(0); }
    }
    // бонус: кожні 100 очок — стираємо промахи
    if (caught && score > 0 && score % 100 === 0 && miss > 0) { miss = 0; bonus = 4; snd.bonus(); }
    else if (caught) snd.catchEgg();
    else if (missed) snd.miss();
    else snd.tick();
    const patch = { eggs, score, miss, laid, ground, bonus, tickFlip: !st.tickFlip };
    if (miss >= 3) {
      patch.over = true;
      sync(patch);
      endGame(score);
      return;
    }
    sync(patch);
    timers.current.tick = setTimeout(tick, period());
  };

  const endGame = (score) => {
    snd.over();
    if (score > best.current) { best.current = score; try { localStorage.setItem(BEST_KEY, String(score)); } catch { /* ignore */ } }
    let n = 0;
    const blink = () => {
      sync({ flash: n % 2 === 0 ? 1 : 0 });
      n++;
      if (n < 8) timers.current.flash = setTimeout(blink, 280);
      else sync({ mode: null, flash: 0, over: false, eggs: [[], [], [], []], ground: null, laid: -1 });
    };
    blink();
    force();
  };

  const startMode = (m) => {
    clearTimers();
    arcade.owner = "wolf";
    snd.start();
    sync({ mode: m, score: 0, miss: 0, eggs: [[], [], [], []], ground: null, laid: -1, over: false, flash: 0, bonus: 0 });
    timers.current.tick = setTimeout(tick, 900);
  };
  const toClock = () => { clearTimers(); sync({ mode: null, eggs: [[], [], [], []], ground: null, laid: -1, over: false, flash: 0 }); };

  // голки на корпусі
  const press = (key, fn) => {
    snd.ch.unlock();
    const ps = pinState.current;
    if (ps[key]) return;
    ps[key] = true;
    force();
    setTimeout(() => snd.pin(), 170);
    setTimeout(() => fn(), 230);
    setTimeout(() => { ps[key] = false; force(); }, 640);
  };

  const setPose = (pose) => {
    if (S.current.pose === pose) { return; }
    snd.ch.unlock();
    snd.move();
    sync({ pose });
  };
  const bw = (pose) => ({
    onPointerDown: (e) => { e.preventDefault(); setPose(pose); },
    onContextMenu: (e) => e.preventDefault(),
  });

  useEffect(() => {
    const down = (e) => {
      const st = S.current;
      if (!st.mode || arcade.owner !== "wolf") return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      const cur = st.pose;
      let side = cur < 2 ? 0 : 1, h = cur % 2;
      if (k === "ArrowLeft" || k === "a" || k === "ф") side = 0;
      else if (k === "ArrowRight" || k === "d" || k === "в") side = 1;
      else if (k === "ArrowUp" || k === "w" || k === "ц") h = 0;
      else if (k === "ArrowDown" || k === "s" || k === "ы" || k === "і") h = 1;
      else return;
      e.preventDefault();
      setPose(side * 2 + h);
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // пауза, коли блок поза екраном або вкладка прихована
  useEffect(() => {
    const stop = () => { if (S.current.mode) { clearTimeout(timers.current.tick); timers.current.tick = null; } };
    const go = () => { if (S.current.mode && !S.current.over && !timers.current.tick) timers.current.tick = setTimeout(tick, 800); };
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? go() : stop()), { threshold: 0.15 });
    io.observe(rootRef.current);
    const vis = () => (document.hidden ? stop() : go());
    document.addEventListener("visibilitychange", vis);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", vis); clearTimers(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const playing = !!s.mode;
  const blank = s.flash === 1;
  const digits = playing ? String(Math.min(9999, s.score)).padStart(4, " ").split("").map((ch) => (ch === " " ? null : Number(ch))) : [Math.floor(s.hh / 10), s.hh % 10, Math.floor(s.mm / 10), s.mm % 10];
  const renderPin = (id, label, onPress) => (
    <div className={`impin impin--${id}`} key={id}>
      <button type="button" className={`impin__hit${pinState.current[id] ? " is-pressed" : ""}`} onClick={() => press(id, onPress)} aria-label={label} title={ui.hint}>
        <i className="impin__cap"><i className="impin__hole" /></i>
        <svg className="impin__needle" viewBox="0 0 80 12" aria-hidden="true">
          <defs><linearGradient id={`nd${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4f6f8" /><stop offset="0.5" stopColor="#aab2ba" /><stop offset="1" stopColor="#5c646c" /></linearGradient></defs>
          <path d="M0 6 L62 4.3 V7.7Z" fill={`url(#nd${id})`} />
          <rect x="62" y="3.6" width="16" height="4.8" rx="2.4" fill={`url(#nd${id})`} />
          <ellipse cx="72" cy="6" rx="3.4" ry="1.4" fill="#3a4047" />
        </svg>
      </button>
      <span className="impin__label">{label}</span>
    </div>
  );
  const round = (pose, cls, label) => (
    <div className={`imround imround--${cls}`}>
      <i className="imround__tri" aria-hidden="true" />
      <button type="button" className="imround__btn" aria-label={label} {...bw(pose)} />
    </div>
  );

  return (
    <section className="wolf" ref={rootRef} aria-label={ui.title}>
      <h2 className="wolf__title">{ui.title}</h2>
      <p className="wolf__sub">{ui.sub}</p>
      <div className="im">
        <div className="im__logo"><i />ИМ</div>
        <div className="im__bezel">
          <b className="im__title">НУ, ПОГОДИ!</b>
          <div className="im__lcd" role="img" aria-label={ui.aria}>
            <svg viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="xMidYMid slice" className={`wsvg${blank ? " is-blank" : ""}`}>
              <BG />
              <g className="wlayer">
                <ClockIcon on={!playing} />
                <Digit x={178} y={10} d={digits[0]} />
                <Digit x={197} y={10} d={digits[1]} />
                {!playing && <g className={`wlcd ${s.colon ? "on" : ""}`}><circle cx="219" cy="18" r="2" /><circle cx="219" cy="30" r="2" /></g>}
                <Digit x={228} y={10} d={digits[2]} />
                <Digit x={247} y={10} d={digits[3]} />
                {/* промахи */}
                {[0, 1, 2].map((i) => (
                  <g key={i} className={`wlcd ${playing && s.miss > i ? "on" : ""}`} transform={`translate(${196 + i * 24} 58)`}>
                    <path d="M-8 6 q0 -11 8 -11 q8 0 8 11 l-3 -3 l-3 3 l-2 -3 l-2 3 l-3 -3 l-3 3Z" />
                  </g>
                ))}
                {/* кури */}
                {[0, 1, 2, 3].map((c) => {
                  const left = c < 2;
                  const x = left ? 16 : VW - 16;
                  const y = CH[c].a[1] - 6;
                  return s.laid === c && playing ? <Hen key={c} x={x} y={y} flip={!left} wing={s.tickFlip} /> : <HenGhost key={c} x={x} y={y} flip={!left} />;
                })}
                {/* яйця */}
                {s.eggs.map((arr, c) => arr.map((k, i) => { const [x, y] = eggPos(c, k); return <Egg key={`${c}-${i}-${k}`} x={x} y={y} rot={(c < 2 ? 1 : -1) * ((k % 2) * 40 - 20)} />; }))}
                {/* розбите яйце + курча */}
                {[0, 1].map((side) => {
                  const on = !!(s.ground && s.ground.side === side);
                  return (
                    <g key={side}>
                      <Burst x={side ? 338 : 102} y={222} on={on} />
                      <Chick x={side ? 418 : 22} y={228} flip={!!side} on={on} />
                      <Chick x={side ? 396 : 44} y={228} flip={!!side} on={on} />
                    </g>
                  );
                })}
                {/* вовк */}
                {[0, 1, 2, 3].map((p) => <WolfPose key={p} pose={p} on={s.pose === p} />)}
                {/* позначки режиму */}
                <text x="8" y="236" className={`wlcd wtext ${s.mode === "A" ? "on" : ""}`}>{ui.a}</text>
                <text x={VW - 8} y="236" textAnchor="end" className={`wlcd wtext ${s.mode === "B" ? "on" : ""}`}>{ui.b}</text>
              </g>
            </svg>
            <div className="im__glare" />
          </div>
          <b className="im__model">{ui.brand} {ui.model}</b>
        </div>
        <div className="im__right">
          <div className="im__rect">
            {renderPin("a", ui.a, () => startMode("A"))}
            {renderPin("b", ui.b, () => startMode("B"))}
            {renderPin("t", ui.time, toClock)}
          </div>
          <div className="im__leds" aria-hidden="true">
            <span className="im__bell"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 3c-3 0-5 2.2-5 5v4l-2 4h14l-2-4V8c0-2.8-2-5-5-5zM10 19a2 2 0 0 0 4 0" fill="none" stroke="#222" strokeWidth="1.6" /></svg><i className="im__led" /></span>
            <span className="im__bell"><svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="13" r="7" fill="none" stroke="#222" strokeWidth="1.6" strokeDasharray="2 2.4" /><path d="M12 8v5l3 2" stroke="#222" strokeWidth="1.8" fill="none" /></svg><i className={`im__led${playing ? "" : " is-on"}`} /></span>
          </div>
        </div>
        {round(0, "ul", ui.lu)}
        {round(1, "dl", ui.ld)}
        {round(2, "ur", ui.ru)}
        {round(3, "dr", ui.rd)}
      </div>
      <div className="im__foot">
        <span className="im__best">{ui.best}: <b>{String(best.current).padStart(3, "0")}</b></span>
        <SoundButton channel={snd.ch} label={ui.sound} />
      </div>
      <p className="wcase__keys">{ui.keys}</p>
    </section>
  );
};

export default Wolf;
