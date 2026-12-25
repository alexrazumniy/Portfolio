// «Морський бій»: механіка автомата, звірена з відео справжньої машини.
// Приціл нерухомий, повертається весь перископ; торпеда йде туди, куди він дивився в мить пуску,
// і пливе 2,5 секунди. Влучання: світло в ящику гасне, за кораблем спалахує вогонь,
// далі темрява, і ланцюг із кораблями рушає у зворотний бік.
import * as snd from "./seaSound";
import { arcade } from "../../utils/arcadeAudio";
import { createScene, BOX, SHIP_W } from "./seaScene";

const START_AMMO = 10;
const BONUS_AMMO = 3;
const BEST_KEY = "seaBattleBest";
const YAW_MAX = 0.4;
const TORP_Z0 = 2.3;
const TORP_TIME = 2.5; // стільки минає від пуску до влучання на записі автомата
const TORP_SPEED = (BOX.shipZ - TORP_Z0) / TORP_TIME;
const BLAST = 0.9; // скільки горить вогонь
const BOOM_AT = 1.15; // гул вибуху в автоматі приходить уже в темряві
const DARK = 2.4; // коли знову вмикається світло
const EXIT = BOX.half + 0.4; // за скелями корабля вже не видно
const GAP = 4.7;
// частка ширини комірки, яку справді займає корпус; менший корабель — більше очок
const TYPES = [{ hit: 0.3, pts: 50 }, { hit: 0.42, pts: 30 }, { hit: 0.46, pts: 20 }];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export const createGame = (canvas, cb, labels) => {
  const scene = createScene(canvas, labels);
  if (!scene) return null;
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let t = 0;
  let state = "idle"; // idle | play | over
  let score = 0, ammo = START_AMMO, kills = 0, best = 0, log = [];
  let newBest = false, bonus = false, paused = false;
  try { best = Number(localStorage.getItem(BEST_KEY) || 0); } catch { /* ignore */ }

  // перископ важкий: рука задає ціль (aim), а голова доганяє її з інерцією
  let aim = 0, yaw = 0, yawV = 0, turn = 0;
  const keys = { l: false, r: false, fast: false };
  let lamp = 0.35, lampOn = true, lampT = 9;
  let ships = [], dir = 1, speed = 0.7;
  let touch = null;
  let torp = null, hit = null, endTimer = -1;
  let visible = true, raf = 0, last = 0, dead = false;
  let quality = 1, slow = 0;

  const emit = () => cb.onHud({ state, score, ammo, best, kills, log, newBest, bonus, paused, hit: !!hit && hit.age < BLAST, run: !!torp });

  const newSpeed = () => 0.5 + Math.random() * 0.3;
  const nextType = (avoid) => { let n; do { n = Math.floor(Math.random() * TYPES.length); } while (n === avoid); return n; };
  const populate = () => {
    dir = Math.random() < 0.5 ? 1 : -1; speed = newSpeed();
    ships = [{ x: -dir * 2.3, type: nextType(-1) }];
  };

  const startGame = () => {
    score = 0; ammo = START_AMMO; kills = 0; log = []; endTimer = -1; newBest = false; bonus = false; paused = false;
    torp = null; hit = null; lampOn = true; lampT = 0;
    state = "play";
    arcade.owner = "sea";
    canvas.style.touchAction = "none";
    populate();
    snd.direction(dir); snd.ambient(true); snd.begin();
    emit();
  };

  const fire = () => {
    if (state !== "play" || paused || endTimer >= 0 || torp || hit) return false;
    if (ammo <= 0) { snd.empty(); return false; }
    ammo--;
    const slope = Math.tan(yaw);
    torp = { x0: BOX.headR * (Math.sin(yaw) - Math.cos(yaw) * slope), z: TORP_Z0, slope };
    snd.launch();
    emit();
    return true;
  };

  const strike = (s) => {
    const { pts } = TYPES[s.type];
    kills++; score += pts; log = [...log, true];
    if (score > best) { best = score; newBest = true; try { localStorage.setItem(BEST_KEY, String(best)); } catch { /* ignore */ } }
    if (!bonus && kills === START_AMMO && log.length === START_AMMO) { bonus = true; ammo += BONUS_AMMO; }
    hit = { ship: s, age: 0 };
    lampOn = false; lampT = 0;
    snd.relay();
    emit();
  };

  // клавіші, курсор і дотик знову належать сторінці
  const letGo = () => {
    canvas.style.touchAction = "pan-y";
    keys.l = keys.r = false; touch = null;
    if (document.activeElement === canvas) canvas.blur();
  };
  const pause = () => {
    if (state !== "play" || paused) return;
    paused = true; letGo(); snd.stopAll(); emit();
  };
  const resume = () => {
    if (state !== "play" || !paused) return;
    paused = false; arcade.owner = "sea"; canvas.style.touchAction = "none"; snd.ambient(true); emit();
  };
  const quit = () => {
    const was = state === "play";
    state = "idle"; paused = false; torp = null; hit = null; endTimer = -1; lampOn = true; aim = 0; log = []; score = 0; kills = 0; ammo = START_AMMO; bonus = false; newBest = false;
    letGo(); snd.stopAll();
    if (was) snd.relay();
    emit();
  };

  const finish = () => {
    state = "over";
    letGo();
    snd.stopAll(); snd.relay();
    const record = newBest && score > 0;
    emit();
    cb.onOver({ score, best, record, kills, shots: log.length });
  };

  const update = (dt) => {
    t += dt;
    // перископ
    const want = (keys.r - keys.l) * (keys.fast ? 0.8 : 0.42);
    turn += (want - turn) * Math.min(1, dt * 14);
    aim = clamp(aim + turn * dt, -YAW_MAX, YAW_MAX);
    yawV += ((aim - yaw) * 130 - yawV * 21) * dt;
    yaw += yawV * dt;

    // лампи розжарення: спалахують із миготінням, гаснуть миттєво
    lampT += dt;
    const full = state === "play" ? 1 : 0.5;
    let goal = lampOn ? full : 0;
    if (lampOn && !reduce && lampT < 0.32) goal *= lampT < 0.07 ? 0.7 : lampT < 0.15 ? 0.12 : 0.8;
    lamp += (goal - lamp) * Math.min(1, dt * (lampOn ? 14 : 26));

    // ланцюг із кораблями; під час вогню він стоїть
    if (!hit) {
      ships.forEach((s) => { s.x += dir * speed * dt; });
      ships = ships.filter((s) => s.x * dir < EXIT);
      if (!ships.some((s) => s.x * dir < GAP - EXIT)) ships.push({ x: -dir * EXIT, type: nextType(ships.length ? ships[ships.length - 1].type : -1) });
    } else {
      const before = hit.age;
      hit.age += dt;
      if (before < BLAST && hit.age >= BLAST) emit();
      if (before < BOOM_AT && hit.age >= BOOM_AT) snd.boom();
      if (hit.age >= DARK) {
        dir = -dir; speed = newSpeed();
        hit.ship.type = nextType(hit.ship.type);
        hit = null; lampOn = true; lampT = 0;
        snd.relay(); snd.direction(dir);
        emit();
      }
    }

    if (torp) {
      torp.z += TORP_SPEED * dt;
      if (torp.z >= BOX.shipZ) {
        const x = torp.x0 + BOX.shipZ * torp.slope;
        torp = null;
        const target = ships.find((s) => Math.abs(s.x - x) < SHIP_W * TYPES[s.type].hit + 0.04);
        if (target) strike(target); else { log = [...log, false]; emit(); }
      }
    }

    if (state === "play") {
      if (endTimer < 0 && ammo <= 0 && !torp && !hit) endTimer = 0.9;
      if (endTimer >= 0 && (endTimer -= dt) <= 0) finish();
    }
  };

  const render = () => {
    const a = hit ? hit.age : 9;
    const power = a < BLAST ? Math.min(1, a / 0.05) * (reduce ? 0.8 : 0.88 + 0.12 * Math.sin(a * 60)) : Math.max(0, 1 - (a - BLAST) / 0.3) * 0.6;
    const list = ships.map((s) => ({ x: s.x, type: s.type, dir }));
    scene.render({
      t: reduce ? 0 : t, yaw, lamp, bonus, sign: state === "play" ? 1 : 0.12, ships: list,
      blast: { x: hit ? hit.ship.x : 0, power, size: 0.8 + 0.3 * Math.min(1, a / 0.2) },
      torp: torp ? { x: torp.x0 + torp.z * torp.slope, z: torp.z, slope: torp.slope, glow: Math.min(1, (torp.z - TORP_Z0) / 0.5) * Math.min(1, (BOX.shipZ - torp.z) / 0.5 + 0.3) } : { x: 0, z: 0, slope: 0, glow: 0 },
    });
    cb.onFrame({ yaw: yaw / YAW_MAX, turn: keys.r - keys.l, run: torp ? (torp.z - TORP_Z0) / (BOX.shipZ - TORP_Z0) : 0, lamp, spin: Math.min(1, Math.abs(yawV) / 0.5) });
  };

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2) * quality;
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    kick();
  };

  const frame = (now) => {
    raf = 0;
    if (dead) return;
    const real = (now - last) / 1000 || 0.016;
    last = now;
    // слабка відеокарта: зменшуємо роздільність, а не плавність
    slow = real > 0.03 && real < 0.5 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 25 && quality > 0.4) { quality *= 0.7; slow = 0; resize(); }
    // довгий кадр ділимо на кроки, щоб пружина перископа лишалася стійкою
    for (let left = paused ? 0 : Math.min(0.12, real); left > 0; left -= 0.016) update(Math.min(0.016, left));
    render();
    if (visible && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const kick = () => {
    if (raf || dead) return;
    if (state === "play" && !paused) snd.ambient(true);
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };

  const quiet = () => { snd.stopAll(); keys.l = keys.r = false; };
  const io = "IntersectionObserver" in window ? new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); else quiet(); }, { threshold: 0.05 }) : null;
  if (io) io.observe(canvas);
  const onVis = () => { if (document.hidden) quiet(); else if (visible) kick(); };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  // ---------- керування ----------
  // миша: де курсор у вікні, туди й повернуто перископ; дотик: провести — повернути, торкнутися — пуск
  let mouse = 0, shift = 0; // mouse === null: останніми повертали стрілки або ручки
  const side = (e) => { const r = canvas.getBoundingClientRect(); return { n: ((e.clientX - r.left) / r.width) * 2 - 1, w: r.width }; };
  const onMove = (e) => {
    if (state !== "play" || paused) return;
    if (e.pointerType !== "touch") {
      // після стрілок миша підхоплює поворот там, де він є, і поступово знову збігається з курсором
      const n = side(e).n * 1.1;
      if (mouse === null) { mouse = n; shift = aim / YAW_MAX - n; return; }
      shift *= Math.max(0, 1 - Math.abs(n - mouse) * 1.5);
      mouse = n;
      aim = clamp(n + shift, -1, 1) * YAW_MAX;
      return;
    }
    if (!touch || touch.id !== e.pointerId) return;
    const dx = e.clientX - touch.x;
    touch.path += Math.abs(dx); touch.x = e.clientX;
    if (touch.path > 8) aim = clamp(aim + (dx / side(e).w) * 1.1, -YAW_MAX, YAW_MAX);
  };
  const onDown = (e) => {
    snd.ch.unlock();
    if (state !== "play") return;
    if (paused) { resume(); return; }
    if (e.pointerType === "touch") {
      touch = { id: e.pointerId, x: e.clientX, path: 0 };
      try { canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    } else if (e.button === 0) fire();
  };
  const onUp = (e) => {
    if (!touch || touch.id !== e.pointerId) return;
    if (touch.path <= 8) fire();
    touch = null;
  };
  const onCancel = () => { touch = null; };
  const KEYMAP = { ArrowLeft: "l", a: "l", ф: "l", ArrowRight: "r", d: "r", в: "r" };
  const norm = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key);
  // найкоротший натиск уже помітно повертає перископ
  const hold = (k, on) => {
    if (on && !keys[k]) { aim = clamp(aim + (k === "r" ? 0.012 : -0.012), -YAW_MAX, YAW_MAX); mouse = null; }
    keys[k] = on;
  };
  // до монети перископ теж крутиться стрілками, якщо автомат перед очима й не йде інша гра
  const inFront = () => {
    if (paused || (arcade.owner && arcade.owner !== "sea")) return false;
    const r = canvas.getBoundingClientRect(), mid = (r.top + r.bottom) / 2;
    return visible && mid > 0 && mid < window.innerHeight;
  };
  const onKeyDown = (e) => {
    const focused = document.activeElement === canvas;
    if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const key = norm(e);
    const playing = state === "play" && !paused && visible && arcade.owner === "sea";
    if (!playing && !focused && !(key.startsWith("Arrow") && KEYMAP[key] && inFront())) return;
    if (KEYMAP[key]) { hold(KEYMAP[key], true); keys.fast = e.shiftKey; }
    else if (key === " " || key === "Enter" || key === "ArrowUp") {
      // кнопка у фокусі сама обробить пробіл і Enter
      if (key !== "ArrowUp" && e.target.tagName === "BUTTON") return;
      if (!e.repeat) { if (paused) resume(); else if (state === "play") fire(); else cb.onStartKey(); }
    } else return;
    e.preventDefault();
  };
  const onKeyUp = (e) => { const key = norm(e); if (KEYMAP[key]) hold(KEYMAP[key], false); keys.fast = e.shiftKey; };
  const onBlur = () => { keys.l = keys.r = false; };

  const listeners = [
    [document, "visibilitychange", onVis], [window, "keydown", onKeyDown], [window, "keyup", onKeyUp], [window, "blur", onBlur],
    [canvas, "pointermove", onMove], [canvas, "pointerdown", onDown], [canvas, "pointerup", onUp], [canvas, "pointercancel", onCancel],
  ];
  listeners.forEach(([el, type, fn]) => el.addEventListener(type, fn));
  canvas.style.touchAction = "pan-y";

  populate();
  emit();
  resize();

  return {
    start: startGame,
    fire,
    pause,
    resume,
    quit,
    hold: (d, on) => hold(d < 0 ? "l" : "r", on),
    resumeSound: () => { if (state === "play" && !paused) snd.ambient(true); },
    relabel: scene.relabel,
    destroy: () => {
      dead = true;
      if (raf) cancelAnimationFrame(raf);
      if (io) io.disconnect();
      ro.disconnect();
      listeners.forEach(([el, type, fn]) => el.removeEventListener(type, fn));
      scene.destroy();
      snd.stopAll();
    },
    // для автотестів
    _debug: () => ({ state, paused, ships, dir, speed, torp, hit, yaw, lamp, ammo, log, quality }),
    _aim: (x) => { aim = clamp(Math.atan2(x, BOX.shipZ), -YAW_MAX, YAW_MAX); },
  };
};
