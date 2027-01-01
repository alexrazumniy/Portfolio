import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { ThemeContext } from "../../context/ThemeProvider";
import SoundButton from "../SoundButton";
import GameBar from "../GameBar";
import { arcade } from "../../utils/arcadeAudio";
import * as au from "./tetAudio";

const COLS = 10, ROWS = 20, CELL = 30;
const BEST_KEY = "tetrisBest";

const UI = {
  ua: {
    title: "Тетріс", sub: "Поле 10×20, привидна фігура, утримання, рівні й жива музика. Клавіатура або великі кнопки під полем.",
    score: "Очки", level: "Рівень", lines: "Лінії", best: "Рекорд", next: "Далі", hold: "Утримання",
    start: "Грати", pause: "Пауза", resume: "Продовжити", over: "Кінець гри", again: "Ще раз", record: "Новий рекорд!",
    keys: "← → рух · ↑ / X поворот · Z проти годинникової · ↓ швидко · Пробіл — скинути · C — утримати · P — пауза",
    left: "Вліво", right: "Вправо", rot: "Поворот", down: "Вниз", drop: "Скинути", holdBtn: "Утримати", on: "УВІМК", off: "ВИМК", sound: "Ефекти", music: "Музика", aria: "Ігрове поле «Тетріс»",
  },
  ru: {
    title: "Тетрис", sub: "Поле 10×20, призрачная фигура, удержание, уровни и живая музыка. Клавиатура или большие кнопки под полем.",
    score: "Очки", level: "Уровень", lines: "Линии", best: "Рекорд", next: "Далее", hold: "Удержание",
    start: "Играть", pause: "Пауза", resume: "Продолжить", over: "Конец игры", again: "Ещё раз", record: "Новый рекорд!",
    keys: "← → движение · ↑ / X поворот · Z против часовой · ↓ быстрее · Пробел — сбросить · C — удержать · P — пауза",
    left: "Влево", right: "Вправо", rot: "Поворот", down: "Вниз", drop: "Сбросить", holdBtn: "Удержать", on: "ВКЛ", off: "ВЫКЛ", sound: "Эффекты", music: "Музыка", aria: "Игровое поле «Тетрис»",
  },
  en: {
    title: "Tetris", sub: "10×20 field, ghost piece, hold, levels and live music. Keyboard or big buttons under the field.",
    score: "Score", level: "Level", lines: "Lines", best: "Best", next: "Next", hold: "Hold",
    start: "Play", pause: "Pause", resume: "Resume", over: "Game over", again: "Play again", record: "New record!",
    keys: "← → move · ↑ / X rotate · Z counter-clockwise · ↓ soft drop · Space hard drop · C hold · P pause",
    left: "Left", right: "Right", rot: "Rotate", down: "Down", drop: "Drop", holdBtn: "Hold", on: "ON", off: "OFF", sound: "Effects", music: "Music", aria: "Tetris game field",
  },
};

const SHAPES = {
  I: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
  O: [[1, 1], [1, 1]],
  T: [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
  S: [[0, 1, 1], [1, 1, 0], [0, 0, 0]],
  Z: [[1, 1, 0], [0, 1, 1], [0, 0, 0]],
  J: [[1, 0, 0], [1, 1, 1], [0, 0, 0]],
  L: [[0, 0, 1], [1, 1, 1], [0, 0, 0]],
};
const NAMES = ["I", "O", "T", "S", "Z", "J", "L"];
const COLORS = { I: "#37d6e8", O: "#f4d63a", T: "#b565e8", S: "#5ed36a", Z: "#ee5a4d", J: "#4f7bf0", L: "#f39b3a" };

const rotCW = (m) => m.map((_, y) => m.map((row) => row[y]).reverse());
const rotCCW = (m) => m.map((_, y) => m.map((row) => row[row.length - 1 - y]));
const KICKS = [[0, 0], [-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1], [-2, 0], [2, 0], [0, -2], [-2, -1], [2, -1]];

const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
};
const drawCell = (c, x, y, s, color, alpha = 1) => {
  c.globalAlpha = alpha;
  c.fillStyle = color; c.fillRect(x, y, s, s);
  const b = Math.max(2, s * 0.14);
  c.fillStyle = shade(color, 1.3); c.beginPath(); c.moveTo(x, y); c.lineTo(x + s, y); c.lineTo(x + s - b, y + b); c.lineTo(x + b, y + b); c.lineTo(x + b, y + s - b); c.lineTo(x, y + s); c.fill();
  c.fillStyle = shade(color, 0.6); c.beginPath(); c.moveTo(x + s, y + s); c.lineTo(x, y + s); c.lineTo(x + b, y + s - b); c.lineTo(x + s - b, y + s - b); c.lineTo(x + s - b, y + b); c.lineTo(x + s, y); c.fill();
  c.fillStyle = "rgba(255,255,255,0.18)"; c.fillRect(x + b, y + b, s - 2 * b, (s - 2 * b) * 0.4);
  c.globalAlpha = 1;
};

const newBag = () => {
  const a = [...NAMES];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

const Tetris = () => {
  const { language } = useContext(ThemeContext);
  const ui = UI[language] || UI.ua;
  const root = useRef(null);
  const box = useRef(null);
  const cvs = useRef(null);
  const holdC = useRef(null);
  const nextC = useRef(null);
  const [hud, setHud] = useState({ state: "idle", score: 0, level: 1, lines: 0, best: 0, record: false });
  const G = useRef(null);

  if (!G.current) {
    let best = 0;
    try { best = Number(localStorage.getItem(BEST_KEY) || 0); } catch { /* ignore */ }
    G.current = {
      board: Array.from({ length: ROWS }, () => Array(COLS).fill(null)),
      cur: null, bag: [], queue: [], hold: null, canHold: true,
      score: 0, lines: 0, level: 1, best, state: "idle", record: false,
      acc: 0, lockT: 0, lockResets: 0, clearing: null, parts: [], shake: 0,
      held: { left: false, right: false, down: false }, das: 0, arr: 0, dir: 0, softAcc: 0, t: 0,
    };
  }

  const emit = useCallback(() => {
    const g = G.current;
    setHud({ state: g.state, score: g.score, level: g.level, lines: g.lines, best: g.best, record: g.record });
  }, []);

  const collide = (m, x, y) => {
    const b = G.current.board;
    for (let r = 0; r < m.length; r++) for (let c = 0; c < m.length; c++) {
      if (!m[r][c]) continue;
      const bx = x + c, by = y + r;
      if (bx < 0 || bx >= COLS || by >= ROWS) return true;
      if (by >= 0 && b[by][bx]) return true;
    }
    return false;
  };
  const pull = () => {
    const g = G.current;
    while (g.queue.length < 5) { if (!g.bag.length) g.bag = newBag(); g.queue.push(g.bag.pop()); }
    return g.queue.shift();
  };
  const spawn = (type) => {
    const g = G.current;
    const t = type || pull();
    if (!type) { while (g.queue.length < 5) { if (!g.bag.length) g.bag = newBag(); g.queue.push(g.bag.pop()); } }
    const m = SHAPES[t].map((r) => [...r]);
    const cur = { t, m, x: Math.floor((COLS - m.length) / 2), y: t === "I" ? -1 : 0 };
    g.acc = 0; g.lockT = 0; g.lockResets = 0; g.canHold = type ? g.canHold : true;
    if (collide(m, cur.x, cur.y)) { g.cur = cur; gameOver(); return; }
    g.cur = cur;
  };
  const ghostY = () => { const g = G.current; let y = g.cur.y; while (!collide(g.cur.m, g.cur.x, y + 1)) y++; return y; };
  const grounded = () => { const g = G.current; return collide(g.cur.m, g.cur.x, g.cur.y + 1); };
  const bumpLock = () => { const g = G.current; if (grounded() && g.lockResets < 15) { g.lockT = 0; g.lockResets++; } };

  const tryMove = (dx) => {
    const g = G.current;
    if (g.state !== "play" || !g.cur || g.clearing) return false;
    if (collide(g.cur.m, g.cur.x + dx, g.cur.y)) return false;
    g.cur.x += dx; bumpLock(); au.move();
    return true;
  };
  const tryRotate = (cw = true) => {
    const g = G.current;
    if (g.state !== "play" || !g.cur || g.clearing || g.cur.t === "O") return;
    const m = cw ? rotCW(g.cur.m) : rotCCW(g.cur.m);
    for (const [kx, ky] of KICKS) {
      if (!collide(m, g.cur.x + kx, g.cur.y + ky)) { g.cur.m = m; g.cur.x += kx; g.cur.y += ky; bumpLock(); au.rotate(); return; }
    }
  };
  const lockPiece = () => {
    const g = G.current;
    const { m, x, y, t } = g.cur;
    let over = true;
    m.forEach((row, r) => row.forEach((v, c) => { if (v && y + r >= 0) { g.board[y + r][x + c] = t; over = over && y + r < 0; } }));
    au.lock();
    const full = [];
    g.board.forEach((row, r) => { if (row.every(Boolean)) full.push(r); });
    if (full.length) {
      g.clearing = { rows: full, t: 0, dur: full.length >= 4 ? 0.55 : 0.32 };
      full.forEach((r) => { for (let c = 0; c < COLS; c++) for (let k = 0; k < 3; k++) g.parts.push({ x: (c + 0.5) * CELL, y: (r + 0.5) * CELL, vx: (Math.random() - 0.5) * 260, vy: -Math.random() * 240 - 40, life: 0.6 + Math.random() * 0.5, max: 1, col: COLORS[g.board[r][c]] || "#fff" }); });
      au.clear(full.length);
      if (full.length >= 4) g.shake = 8;
      g.cur = null;
    } else {
      spawn();
    }
    if (over) { /* зайве */ }
  };
  const finishClear = () => {
    const g = G.current;
    const rows = g.clearing.rows;
    g.board = g.board.filter((_, r) => !rows.includes(r));
    while (g.board.length < ROWS) g.board.unshift(Array(COLS).fill(null));
    const pts = [0, 100, 300, 500, 800][rows.length] * g.level;
    g.score += pts; g.lines += rows.length;
    const lv = Math.floor(g.lines / 10) + 1;
    if (lv > g.level) { g.level = lv; au.setTempo(lv); au.levelUp(); }
    g.clearing = null;
    bestCheck();
    emit();
    spawn();
  };
  const bestCheck = () => {
    const g = G.current;
    if (g.score > g.best) { g.best = g.score; g.record = true; try { localStorage.setItem(BEST_KEY, String(g.best)); } catch { /* ignore */ } }
  };
  const gameOver = () => {
    const g = G.current;
    g.state = "over";
    au.musicStop(true);
    au.gameOver();
    bestCheck();
    emit();
  };

  const start = () => {
    const g = G.current;
    au.sfx.unlock(); au.mus.unlock();
    g.board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    g.bag = []; g.queue = []; g.hold = null; g.score = 0; g.lines = 0; g.level = 1; g.record = false; g.clearing = null; g.parts = [];
    g.held = { left: false, right: false, down: false };
    g.state = "play";
    arcade.owner = "tetris";
    au.setTempo(1);
    spawn();
    au.musicStop(true);
    au.musicStart();
    emit();
  };
  const pauseToggle = (force) => {
    const g = G.current;
    if (g.state === "play" && force !== false) { g.state = "paused"; au.musicStop(); au.pause(true); }
    else if (g.state === "paused" && force !== true) { g.state = "play"; arcade.owner = "tetris"; au.musicStart(); au.pause(false); }
    else return;
    g.held = { left: false, right: false, down: false };
    emit();
  };
  const quit = () => {
    const g = G.current;
    bestCheck();
    g.state = "idle"; g.cur = null; g.clearing = null; g.hold = null; g.parts = [];
    g.board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    g.score = 0; g.lines = 0; g.level = 1; g.record = false;
    g.held = { left: false, right: false, down: false };
    au.musicStop(true);
    emit();
  };
  const hardDrop = () => {
    const g = G.current;
    if (g.state !== "play" || !g.cur || g.clearing) return;
    const y = ghostY();
    g.score += (y - g.cur.y) * 2;
    for (let i = 0; i < 6; i++) g.parts.push({ x: (g.cur.x + 1.5) * CELL + (Math.random() - 0.5) * 60, y: (y + 2) * CELL, vx: (Math.random() - 0.5) * 120, vy: -Math.random() * 120, life: 0.35, max: 1, col: "#ffffff" });
    g.cur.y = y; g.shake = 3;
    au.drop();
    lockPiece();
    bestCheck(); emit();
  };
  const doHold = () => {
    const g = G.current;
    if (g.state !== "play" || !g.cur || g.clearing || !g.canHold) return;
    const t = g.cur.t;
    const prev = g.hold;
    g.hold = t;
    au.hold();
    if (prev) { spawn(prev); } else { spawn(); }
    g.canHold = false;
  };

  const press = (a) => {
    const g = G.current;
    if (g.state !== "play") return;
    if (a === "left" || a === "right") {
      g.held[a === "left" ? "right" : "left"] = false;
      g.held[a] = true; g.dir = a === "left" ? -1 : 1; g.das = 0; g.arr = 0;
      tryMove(g.dir);
    } else if (a === "down") g.held.down = true;
    else if (a === "rot") tryRotate(true);
    else if (a === "rotccw") tryRotate(false);
    else if (a === "drop") hardDrop();
    else if (a === "hold") doHold();
  };
  const release = (a) => { const g = G.current; if (a in g.held) g.held[a] = false; };

  // клавіатура: працює, поки йде гра
  useEffect(() => {
    const MAP = { ArrowLeft: "left", ArrowRight: "right", ArrowDown: "down", ArrowUp: "rot", x: "rot", X: "rot", z: "rotccw", Z: "rotccw", " ": "drop", c: "hold", C: "hold", Shift: "hold" };
    const down = (e) => {
      const g = G.current;
      if ((g.state !== "play" && g.state !== "paused") || arcade.owner !== "tetris") return;
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === "p" || e.key === "P") { pauseToggle(); e.preventDefault(); return; }
      if (g.state !== "play") return; // на паузі стрілки й пробіл гортають сторінку
      const a = MAP[e.key];
      if (!a) return;
      e.preventDefault();
      if (e.repeat) return;
      if (e.target && e.target.tagName === "BUTTON" && e.key === " ") e.target.blur();
      au.sfx.unlock();
      press(a);
    };
    const up = (e) => { const a = MAP[e.key]; if (a) release(a); };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // цикл гри й малювання
  useEffect(() => {
    const canvas = cvs.current, hc = holdC.current, nc = nextC.current;
    const ctx = canvas.getContext("2d"), hctx = hc.getContext("2d"), nctx = nc.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = COLS * CELL * dpr; canvas.height = ROWS * CELL * dpr;
    hc.width = 96 * dpr; hc.height = 80 * dpr;
    nc.width = 96 * dpr; nc.height = 190 * dpr;
    let raf = 0, last = performance.now(), visible = true, dead = false;

    const tpr = (lv) => Math.max(0.03, Math.pow(0.8 - (lv - 1) * 0.007, lv - 1) * 0.9);

    const update = (dt) => {
      const g = G.current;
      g.t += dt;
      g.shake = Math.max(0, g.shake - dt * 30);
      g.parts.forEach((p) => { p.life -= dt; p.vy += 700 * dt; p.x += p.vx * dt; p.y += p.vy * dt; });
      g.parts = g.parts.filter((p) => p.life > 0);
      if (g.state !== "play") return;
      if (g.clearing) { g.clearing.t += dt; if (g.clearing.t >= g.clearing.dur) finishClear(); return; }
      if (!g.cur) return;
      // автоповтор лівої/правої
      const d = g.held.left ? -1 : g.held.right ? 1 : 0;
      if (d) {
        g.das += dt;
        if (g.das > 0.16) { g.arr += dt; while (g.arr > 0.045) { g.arr -= 0.045; tryMove(d); } }
      }
      // гравітація
      const per = g.held.down ? Math.min(tpr(g.level), 0.05) : tpr(g.level);
      if (grounded()) {
        g.lockT += dt;
        if (g.lockT >= 0.5 || (g.held.down && g.lockT >= 0.12)) { lockPiece(); bestCheck(); emit(); }
      } else {
        g.acc += dt;
        while (g.acc >= per && !grounded()) { g.acc -= per; g.cur.y++; if (g.held.down) { g.score++; } }
        if (g.held.down && g.acc >= per) g.acc = 0;
      }
    };

    const miniPiece = (c, t, ox, oy, s) => {
      const m = SHAPES[t];
      // обрізаємо порожні рядки/стовпці, щоб центрувати
      let minR = 9, maxR = 0, minC = 9, maxC = 0;
      m.forEach((row, r) => row.forEach((v, cc) => { if (v) { minR = Math.min(minR, r); maxR = Math.max(maxR, r); minC = Math.min(minC, cc); maxC = Math.max(maxC, cc); } }));
      const w = (maxC - minC + 1) * s, h = (maxR - minR + 1) * s;
      m.forEach((row, r) => row.forEach((v, cc) => { if (v) drawCell(c, ox + (96 - w) / 2 + (cc - minC) * s, oy + (40 - h) / 2 + (r - minR) * s, s - 1, COLORS[t]); }));
    };

    const render = () => {
      const g = G.current;
      const night = document.body.classList.contains("dark");
      const c = ctx;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.save();
      if (g.shake > 0) c.translate((Math.random() - 0.5) * g.shake, (Math.random() - 0.5) * g.shake);
      // фон
      const bg = c.createLinearGradient(0, 0, 0, ROWS * CELL);
      bg.addColorStop(0, night ? "#0d1511" : "#14201a"); bg.addColorStop(1, night ? "#070b09" : "#0d1511");
      c.fillStyle = bg; c.fillRect(0, 0, COLS * CELL, ROWS * CELL);
      c.strokeStyle = "rgba(255,255,255,0.05)"; c.lineWidth = 1; c.beginPath();
      for (let x = 1; x < COLS; x++) { c.moveTo(x * CELL + 0.5, 0); c.lineTo(x * CELL + 0.5, ROWS * CELL); }
      for (let y = 1; y < ROWS; y++) { c.moveTo(0, y * CELL + 0.5); c.lineTo(COLS * CELL, y * CELL + 0.5); }
      c.stroke();
      // зафіксовані клітинки
      const clr = g.clearing;
      g.board.forEach((row, r) => row.forEach((t, cc) => {
        if (!t) return;
        if (clr && clr.rows.includes(r)) {
          const f = Math.floor(clr.t / 0.06) % 2;
          drawCell(c, cc * CELL, r * CELL, CELL, f ? "#ffffff" : COLORS[t]);
          return;
        }
        drawCell(c, cc * CELL, r * CELL, CELL, COLORS[t]);
      }));
      if (g.cur && g.state !== "idle") {
        const gy = (() => { let y = g.cur.y; while (!collide(g.cur.m, g.cur.x, y + 1)) y++; return y; })();
        g.cur.m.forEach((row, r) => row.forEach((v, cc) => {
          if (!v) return;
          const px = (g.cur.x + cc) * CELL;
          if (gy !== g.cur.y) {
            c.strokeStyle = COLORS[g.cur.t]; c.globalAlpha = 0.55; c.lineWidth = 2;
            c.strokeRect(px + 2, (gy + r) * CELL + 2, CELL - 4, CELL - 4); c.globalAlpha = 1;
          }
        }));
        g.cur.m.forEach((row, r) => row.forEach((v, cc) => { if (v && g.cur.y + r >= 0) drawCell(c, (g.cur.x + cc) * CELL, (g.cur.y + r) * CELL, CELL, COLORS[g.cur.t]); }));
      }
      g.parts.forEach((p) => { c.globalAlpha = Math.max(0, p.life / p.max); c.fillStyle = p.col; c.fillRect(p.x - 2, p.y - 2, 4, 4); });
      c.globalAlpha = 1;
      if (clr && clr.rows.length >= 4) { c.fillStyle = `rgba(255,255,255,${0.25 * (1 - clr.t / clr.dur)})`; c.fillRect(0, 0, COLS * CELL, ROWS * CELL); }
      c.restore();

      // утримання
      hctx.setTransform(dpr, 0, 0, dpr, 0, 0); hctx.clearRect(0, 0, 96, 80);
      if (g.hold) { hctx.globalAlpha = g.canHold ? 1 : 0.35; miniPiece(hctx, g.hold, 0, 12, 20); hctx.globalAlpha = 1; }
      // наступні
      nctx.setTransform(dpr, 0, 0, dpr, 0, 0); nctx.clearRect(0, 0, 96, 190);
      g.queue.slice(0, 3).forEach((t, i) => miniPiece(nctx, t, 0, i * 60 + 4, i === 0 ? 20 : 17));
    };

    const frame = (now) => {
      raf = 0;
      if (dead) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      update(dt);
      render();
      if (visible && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) kick(); else pauseToggle(true);
    }, { threshold: 0.1 });
    io.observe(root.current);
    const onVis = () => { if (document.hidden) pauseToggle(true); else kick(); };
    document.addEventListener("visibilitychange", onVis);
    // початкова картинка: заповнюємо чергу «наступних»
    const g = G.current;
    if (!g.queue.length) { while (g.queue.length < 5) { if (!g.bag.length) g.bag = newBag(); g.queue.push(g.bag.pop()); } }
    emit();
    kick();
    const fg = G.current;
    return () => {
      dead = true; if (raf) cancelAnimationFrame(raf); io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      au.musicStop(true);
      fg.state = "idle";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // кнопки на екрані: повторення для ← → ↓ при утриманні
  const hb = (a) => ({
    onPointerDown: (e) => { e.preventDefault(); au.sfx.unlock(); try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ } press(a); },
    onPointerUp: () => release(a),
    onPointerCancel: () => release(a),
    onLostPointerCapture: () => release(a),
    onContextMenu: (e) => e.preventDefault(),
  });

  const [slot, setSlot] = useState(null); // місце для «Закінчити» на телефоні: під рівнем, нічого не накриває
  const playing = hud.state === "play";
  const pad = (n, l) => String(n).padStart(l, "0");

  return (
    <section className="tet" ref={root} aria-label={ui.title}>
      <h2 className="tet__title">{ui.title}</h2>
      <p className="tet__sub">{ui.sub}</p>
      <GameBar owner="tetris" playing={playing || hud.state === "paused"} paused={hud.state === "paused"} box={box} slot={slot} onPause={() => pauseToggle(true)} onResume={() => pauseToggle(false)} onExit={quit} />
      <div className="gcab tet__cab" ref={box}>
        <i className="gcab__rivet gcab__rivet--tl" /><i className="gcab__rivet gcab__rivet--tr" /><i className="gcab__rivet gcab__rivet--bl" /><i className="gcab__rivet gcab__rivet--br" />
        <div className="gcab__plate"><span className="gcab__star" aria-hidden="true">★</span>{ui.title.toUpperCase()}<span className="gcab__star" aria-hidden="true">★</span></div>
        <div className="tet__bar">
          <SoundButton chip note channel={au.mus} label={ui.music} onText={ui.on} offText={ui.off} className="gchip--music"
            onChange={(on) => { if (on) { if (G.current.state === "play") au.musicStart(); } else au.musicStop(); }} />
          <SoundButton chip channel={au.sfx} label={ui.sound} onText={ui.on} offText={ui.off} />
          <button type="button" className="gchip gchip--pause" onClick={() => pauseToggle()} disabled={!playing && hud.state !== "paused"}>
            <span className="gchip__ic" aria-hidden="true">{hud.state === "paused" ? "▶" : "❚❚"}</span>
            <span className="gchip__txt">{hud.state === "paused" ? ui.resume : ui.pause}</span>
          </button>
        </div>
        <div className="tet__main">
          <div className="tet__screen">
            <canvas ref={cvs} className="tet__canvas" role="img" aria-label={ui.aria} />
            {hud.state === "idle" && (
              <div className="tet__overlay">
                <b className="tet__big">{ui.title}</b>
                <button type="button" className="gstart" onClick={start}>{ui.start}</button>
              </div>
            )}
            {hud.state === "paused" && (
              <div className="tet__overlay" role="status">
                <b className="tet__big">{ui.pause}</b>
                <button type="button" className="gstart" onClick={() => pauseToggle(false)}>{ui.resume}</button>
              </div>
            )}
            {hud.state === "over" && (
              <div className="tet__overlay" role="status">
                <b className="tet__big">{ui.over}</b>
                <span className="tet__res">{ui.score}: <em>{hud.score}</em></span>
                {hud.record && <i className="tet__rec">★ {ui.record}</i>}
                <button type="button" className="gstart" onClick={start}>{ui.again}</button>
              </div>
            )}
          </div>
          <div className="tet__side">
            <div className="tet__box tet__box--next"><span>{ui.next}</span><canvas ref={nextC} className="tet__mini tet__mini--next" aria-hidden="true" /></div>
            <div className="tet__box"><span>{ui.hold}</span><canvas ref={holdC} className="tet__mini tet__mini--hold" aria-hidden="true" /></div>
            <div className="gdisp"><span>{ui.score}</span><b>{pad(hud.score, 6)}</b></div>
            <div className={`gdisp gdisp--hi${hud.record ? " is-new" : ""}`}><span>{ui.best}</span><b>{pad(hud.best, 6)}</b></div>
            <div className="tet__duo">
              <div className="gdisp"><span>{ui.level}</span><b>{pad(hud.level, 2)}</b></div>
              <div className="gdisp"><span>{ui.lines}</span><b>{pad(hud.lines, 3)}</b></div>
            </div>
            <div className="tet__exit" ref={setSlot} />
          </div>
        </div>
        <div className="tet__pad" role="group" aria-label="controls">
          <button type="button" className="tbtn tbtn--dir" aria-label={ui.left} {...hb("left")}><b>◀</b><small>{ui.left}</small></button>
          <button type="button" className="tbtn tbtn--rot" aria-label={ui.rot} {...hb("rot")}><b>⟳</b><small>{ui.rot}</small></button>
          <button type="button" className="tbtn tbtn--dir" aria-label={ui.right} {...hb("right")}><b>▶</b><small>{ui.right}</small></button>
          <button type="button" className="tbtn tbtn--hold" aria-label={ui.holdBtn} {...hb("hold")}><b>⇄</b><small>{ui.holdBtn}</small></button>
          <button type="button" className="tbtn tbtn--dir" aria-label={ui.down} {...hb("down")}><b>▼</b><small>{ui.down}</small></button>
          <button type="button" className="tbtn tbtn--drop" aria-label={ui.drop} {...hb("drop")}><b>⤓</b><small>{ui.drop}</small></button>
        </div>
        <p className="tet__keys">{ui.keys}</p>
      </div>
    </section>
  );
};

export default Tetris;
