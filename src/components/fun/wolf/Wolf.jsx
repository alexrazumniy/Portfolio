import { useContext, useEffect, useReducer, useRef } from "react";
import { ThemeContext } from "../../context/ThemeProvider";
import SoundButton from "../SoundButton";
import * as snd from "./wolfSound";

// Електронна гра «Ну, погоди!» («Електроніка ІМ-02»), намальована з нуля в SVG/CSS.
// Вовк ловить яйця в одному з чотирьох положень; три промахи — кінець. Кнопки GAME A / GAME B / TIME
// на корпусі — заглиблені, тиснуть їх лише голкою (курсор-голка, анімація, звук).
const BEST_KEY = "wolfBest";
const UI = {
  ua: { title: "Ну, погоди!", sub: "Електронна гра часів СРСР: вовк ловить яйця з чотирьох лотків. Три розбитих — і кінець. Кнопки режимів тисніть лише голкою.", a: "ГРА А", b: "ГРА Б", time: "ЧАС", best: "Рекорд", brand: "ЕЛЕКТРОНІКА", model: "ІМ-02", lu: "Вгору ліворуч", ld: "Вниз ліворуч", ru: "Вгору праворуч", rd: "Вниз праворуч", sound: "Звук", keys: "Стрілки або WASD — положення вовка. Кнопки режимів тисніть голкою (курсор-голка).", hint: "Тисніть голкою", aria: "Екран гри «Ну, погоди!»" },
  ru: { title: "Ну, погоди!", sub: "Электронная игра времён СССР: волк ловит яйца с четырёх лотков. Три разбитых — и конец. Кнопки режимов нажимаются только иголкой.", a: "ИГРА А", b: "ИГРА Б", time: "ВРЕМЯ", best: "Рекорд", brand: "ЭЛЕКТРОНИКА", model: "ИМ-02", lu: "Вверх влево", ld: "Вниз влево", ru: "Вверх вправо", rd: "Вниз вправо", sound: "Звук", keys: "Стрелки или WASD — положение волка. Кнопки режимов жмите иголкой (курсор-иголка).", hint: "Жмите иголкой", aria: "Экран игры «Ну, погоди!»" },
  en: { title: "Nu, pogodi!", sub: "A Soviet-era electronic game: the wolf catches eggs from four chutes. Three broken eggs and it is over. The mode buttons can only be pressed with a needle.", a: "GAME A", b: "GAME B", time: "TIME", best: "Best", brand: "ELEKTRONIKA", model: "IM-02", lu: "Up left", ld: "Down left", ru: "Up right", rd: "Down right", sound: "Sound", keys: "Arrows or WASD move the wolf. Press the mode buttons with the needle cursor.", hint: "Press with the needle", aria: "Nu, pogodi! game screen" },
};

// шляхи яєць: початок і кінець кожного лотка (0 ЛВ, 1 ЛН, 2 ПВ, 3 ПН)
const CH = [
  { a: [38, 66], b: [138, 98] },
  { a: [38, 130], b: [138, 162] },
  { a: [362, 66], b: [262, 98] },
  { a: [362, 130], b: [262, 162] },
];
const BASKET = [[150, 110], [150, 172], [250, 110], [250, 172]];
const eggPos = (c, k) => {
  const t = 0.07 + 0.21 * k;
  return [CH[c].a[0] + (CH[c].b[0] - CH[c].a[0]) * t, CH[c].a[1] + (CH[c].b[1] - CH[c].a[1]) * t - 7];
};

const SEG = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg" };
const Digit = ({ x, y, d, ghost = true, w = 16, h = 28, th = 3.4 }) => {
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
  return (
    <g>
      {Object.keys(segs).map((k) => <path key={k} d={segs[k]} className={on.includes(k) ? "wlcd on" : ghost ? "wlcd" : "wlcd off"} />)}
    </g>
  );
};

const Egg = ({ x, y, rot = 0 }) => <ellipse cx={x} cy={y} rx="4.6" ry="6.2" transform={`rotate(${rot} ${x} ${y})`} className="wlcd on" />;

const Hen = ({ x, y, flip, wing }) => (
  <g className="wlcd on" transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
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
  <g className="wlcd" transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
    <ellipse cx="0" cy="0" rx="11" ry="8" /><circle cx="-10" cy="-8" r="5" /><path d="M9 -2 L19 -9 L16 0 L20 4 L9 4Z" />
  </g>
);

const Chick = ({ x, y, flip }) => (
  <g className="wlcd on" transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
    <circle cx="0" cy="0" r="5.5" /><circle cx="-6" cy="-4" r="3.6" /><path d="M-9 -4 L-13 -3 L-9 -2Z" />
    <path d="M-2 5 v4 M2 5 v4" stroke="currentColor" strokeWidth="1.6" />
  </g>
);
const Broken = ({ x, y }) => (
  <g className="wlcd on">
    <path d={`M${x - 10} ${y} q5 -9 10 -2 l-3 3 l-3 -2 l-2 3Z`} />
    <path d={`M${x + 1} ${y} q5 -8 10 -1 l-3 3 l-3 -2 l-2 3Z`} />
  </g>
);

// вовк: силует; side 0/1 (ліво/право), up 0/1 → поза = side*2 + (up?0:1)
const WolfPose = ({ pose, on }) => {
  const side = pose < 2 ? 0 : 1;
  const [bx, by] = BASKET[pose];
  const cls = on ? "wlcd on" : "wlcd";
  return (
    <g className={cls} transform={side ? "translate(400 0) scale(-1 1)" : undefined}>
      {/* у дзеркальній позі малюємо ту саму ліву фігуру, лише кошик беремо з лівого боку */}
      <WolfBody bx={side ? 400 - bx : bx} by={by} />
    </g>
  );
};
const WolfBody = ({ bx, by }) => (
  <g>
    {/* ноги й взуття */}
    <rect x="185" y="205" width="12" height="46" rx="3" /><rect x="203" y="205" width="12" height="46" rx="3" />
    <ellipse cx="187" cy="253" rx="11" ry="5.5" /><ellipse cx="213" cy="253" rx="11" ry="5.5" />
    {/* тулуб */}
    <path d="M181 152 q19 -8 38 0 l4 56 h-46Z" />
    {/* хвіст */}
    <path d="M219 196 q18 4 22 -14 q-8 6 -20 2Z" />
    {/* рука з кошиком */}
    <path d={`M193 160 L${bx + 8} ${by + 8}`} stroke="currentColor" strokeWidth="9" strokeLinecap="round" fill="none" />
    <path d="M207 164 q8 14 4 28" stroke="currentColor" strokeWidth="8" strokeLinecap="round" fill="none" />
    <path d={`M${bx - 15} ${by - 2} h30 l-4 14 q-11 5 -22 0Z`} />
    <path d={`M${bx - 13} ${by - 2} q13 -17 26 0`} stroke="currentColor" strokeWidth="2.4" fill="none" />
    {/* голова */}
    <circle cx="201" cy="131" r="19" />
    <path d="M186 119 L181 95 L197 112Z" /><path d="M216 119 L222 95 L206 112Z" />
    <path d="M200 138 q-20 -4 -29 4 q6 11 28 8Z" />
    <circle cx="172" cy="141" r="2.6" className="wnose" />
    <ellipse cx="195" cy="127" rx="4.4" ry="4" className="weye" /><circle cx="194" cy="127.5" r="1.8" className="wpupil" />
    <path d="M184 118 q9 -7 18 -2" stroke="currentColor" strokeWidth="2.4" fill="none" />
    <path d="M197 150 l3 -3 l3 3 l3 -3 l3 3" className="wteeth" />
  </g>
);

const BG = () => (
  <g>
    <defs>
      <linearGradient id="wSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#aedbe6" /><stop offset="1" stopColor="#eaf3d3" /></linearGradient>
      <linearGradient id="wGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9fc88b" /><stop offset="1" stopColor="#6fa267" /></linearGradient>
    </defs>
    <rect width="400" height="300" fill="url(#wSky)" />
    <circle cx="340" cy="30" r="15" fill="#fff0a8" opacity="0.9" />
    <g fill="#fff" opacity="0.85"><ellipse cx="108" cy="30" rx="26" ry="8" /><ellipse cx="124" cy="25" rx="16" ry="8" /><ellipse cx="288" cy="46" rx="22" ry="7" /></g>
    <path d="M0 238 q70 -52 140 -8 q70 -40 140 -4 q60 -26 120 6 V300 H0Z" fill="#b9d49e" />
    <rect y="252" width="400" height="48" fill="url(#wGround)" />
    {/* будиночок на задньому плані */}
    <g opacity="0.95"><rect x="170" y="212" width="60" height="42" fill="#efe1b8" /><path d="M164 214 L200 186 L236 214Z" fill="#b5503a" /><rect x="192" y="230" width="16" height="24" fill="#8a5a2b" /><rect x="176" y="222" width="10" height="10" fill="#9fd0e0" /><rect x="214" y="222" width="10" height="10" fill="#9fd0e0" /></g>
    <g fill="#5e8f5a"><circle cx="62" cy="236" r="16" /><circle cx="338" cy="236" r="16" /></g>
    <g fill="#7a5530"><rect x="59" y="240" width="6" height="16" /><rect x="335" y="240" width="6" height="16" /></g>
    {/* курники й лотки */}
    {[0, 1, 2, 3].map((c) => {
      const left = c < 2;
      const cx = left ? 0 : 360;
      const y = CH[c].a[1];
      return (
        <g key={c}>
          <rect x={cx} y={y - 22} width="40" height="38" fill="#c78b4a" stroke="#6a4420" strokeWidth="1.4" />
          <path d={`M${cx - 3} ${y - 22} L${cx + 20} ${y - 38} L${cx + 43} ${y - 22}Z`} fill="#b5503a" stroke="#6a4420" strokeWidth="1.2" />
          <rect x={left ? cx + 4 : cx + 20} y={y - 12} width="16" height="22" rx="2" fill="#3b2a18" opacity="0.85" />
          <path d={`M${CH[c].a[0]} ${CH[c].a[1] + 4} L${CH[c].b[0]} ${CH[c].b[1] + 4}`} stroke="#6a4420" strokeWidth="6" strokeLinecap="round" />
          <path d={`M${CH[c].a[0]} ${CH[c].a[1] + 2} L${CH[c].b[0]} ${CH[c].b[1] + 2}`} stroke="#b97c3c" strokeWidth="3.4" strokeLinecap="round" />
          <path d={`M${CH[c].a[0] + 20} ${CH[c].a[1] + 6} v14 M${CH[c].b[0] - 20} ${CH[c].b[1] + 8} v14`} stroke="#6a4420" strokeWidth="2.6" />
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
      if (!st.mode) return;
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
    <div className="wpin" key={id}>
      <button type="button" className={`wpin__hit${pinState.current[id] ? " is-pressed" : ""}`} onClick={() => press(id, onPress)} aria-label={label} title={ui.hint}>
        <i className="wpin__hole"><i className="wpin__dot" /></i>
        <svg className="wpin__needle" viewBox="0 0 80 12" aria-hidden="true">
          <defs><linearGradient id={`nd${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4f6f8" /><stop offset="0.5" stopColor="#aab2ba" /><stop offset="1" stopColor="#5c646c" /></linearGradient></defs>
          <path d="M0 6 L62 4.3 V7.7Z" fill={`url(#nd${id})`} />
          <rect x="62" y="3.6" width="16" height="4.8" rx="2.4" fill={`url(#nd${id})`} />
          <ellipse cx="72" cy="6" rx="3.4" ry="1.4" fill="#3a4047" />
        </svg>
      </button>
      <span className="wpin__label">{label}</span>
    </div>
  );

  return (
    <section className="wolf" ref={rootRef} aria-label={ui.title}>
      <h2 className="wolf__title">{ui.title}</h2>
      <p className="wolf__sub">{ui.sub}</p>
      <div className="wcase">
        <i className="wcase__screw wcase__screw--tl" /><i className="wcase__screw wcase__screw--tr" /><i className="wcase__screw wcase__screw--bl" /><i className="wcase__screw wcase__screw--br" />
        <div className="wcase__head">
          <span className="wcase__brand">{ui.brand}<small>{ui.model}</small></span>
          <b className="wcase__name">{ui.title}</b>
          <span className="wcase__best">{ui.best}: {String(best.current).padStart(3, "0")}</span>
        </div>
        <div className="wcase__body">
          <div className="wcase__col">
            <button type="button" className="wbtn" aria-label={ui.lu} {...bw(0)}><span>↖</span></button>
            <button type="button" className="wbtn" aria-label={ui.ld} {...bw(1)}><span>↙</span></button>
          </div>
          <div className="wcase__lcd" role="img" aria-label={ui.aria}>
            <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" className={`wsvg${blank ? " is-blank" : ""}`}>
              <BG />
              {/* LCD-шар: сегменти */}
              <g className="wlayer">
                {/* цифри */}
                <Digit x={150} y={10} d={digits[0]} />
                <Digit x={172} y={10} d={digits[1]} />
                <Digit x={206} y={10} d={digits[2]} />
                <Digit x={228} y={10} d={digits[3]} />
                {!playing && <g className={`wlcd ${s.colon ? "on" : ""}`}><circle cx="199" cy="18" r="2.3" /><circle cx="199" cy="32" r="2.3" /></g>}
                {playing && <g className="wlcd on"><text x="262" y="34" className="wmode">{s.mode}</text></g>}
                {/* промахи */}
                {[0, 1, 2].map((i) => (
                  <g key={i} className={`wlcd ${playing && s.miss > i ? "on" : ""}`} transform={`translate(${176 + i * 24} 64)`}>
                    <path d="M-8 4 q0 -11 8 -11 q8 0 8 11 l-3 -3 l-3 3 l-2 -3 l-2 3 l-3 -3 l-3 3Z" />
                  </g>
                ))}
                {/* кури */}
                {[0, 1, 2, 3].map((c) => {
                  const left = c < 2;
                  const x = left ? 20 : 380;
                  const y = CH[c].a[1] - 2;
                  return s.laid === c && playing ? <Hen key={c} x={x} y={y} flip={!left} wing={s.tickFlip} /> : <HenGhost key={c} x={x} y={y} flip={!left} />;
                })}
                {/* яйця */}
                {s.eggs.map((arr, c) => arr.map((k, i) => { const [x, y] = eggPos(c, k); return <Egg key={`${c}-${i}-${k}`} x={x} y={y} rot={(c < 2 ? 1 : -1) * ((k % 2) * 40 - 20)} />; }))}
                {/* розбите яйце + курча */}
                {[0, 1].map((side) => {
                  const on = s.ground && s.ground.side === side;
                  const x = side ? 320 : 80;
                  return on ? (
                    <g key={side}><Broken x={x} y={262} /><Chick x={side ? 350 : 52} y={262} flip={!!side} /></g>
                  ) : (
                    <g key={side} className="wlcd"><path d={`M${x - 10} 262 q5 -9 10 -2 l-3 3 l-3 -2 l-2 3Z`} /></g>
                  );
                })}
                {/* вовк */}
                {[0, 1, 2, 3].map((p) => <WolfPose key={p} pose={p} on={s.pose === p} />)}
              </g>
            </svg>
            <div className="wcase__glare" />
          </div>
          <div className="wcase__col">
            <button type="button" className="wbtn" aria-label={ui.ru} {...bw(2)}><span>↗</span></button>
            <button type="button" className="wbtn" aria-label={ui.rd} {...bw(3)}><span>↘</span></button>
          </div>
        </div>
        <div className="wcase__pins">
          {renderPin("a", ui.a, () => startMode("A"))}
          {renderPin("b", ui.b, () => startMode("B"))}
          {renderPin("t", ui.time, toClock)}
          <SoundButton channel={snd.ch} label={ui.sound} />
        </div>
        <p className="wcase__keys">{ui.keys}</p>
      </div>
    </section>
  );
};

export default Wolf;
