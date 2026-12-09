// Звуки меню.
// Наведення — тихий синтезований «цок» (Web Audio, без файлів).
// Клік — ваш звук із public/sounds.
// Браузер вмикає звук лише після першого кліку чи дотику на сторінці — це нормально.
const base = import.meta.env.BASE_URL;
const click = new Audio(`${base}sounds/like_console.mp3`);
click.volume = 0.18;

const KEY = "soundOn";
export const isSoundOn = () => {
  try {
    return localStorage.getItem(KEY) !== "0";
  } catch {
    return true;
  }
};
export const setSoundOn = (on) => {
  try {
    localStorage.setItem(KEY, on ? "1" : "0");
  } catch {
    /* ignore */
  }
};

let ctx = null;
const getCtx = () => {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
};
// Розблоковуємо звук при першій взаємодії
["pointerdown", "keydown", "touchstart"].forEach((type) =>
  window.addEventListener(type, () => getCtx(), { once: true, passive: true })
);

// Тихий короткий «цок». Висота трохи різна для кожного пункту (пентатоніка),
// тож при проведенні мишкою по меню виходить ледь помітна мелодія.
const notes = [659.3, 740, 830.6, 987.8, 1108.7, 1318.5];
let lastHover = 0;

export const playHover = (index = 0) => {
  if (!isSoundOn()) return;
  const now = performance.now();
  if (now - lastHover < 50) return;
  lastHover = now;
  const ac = getCtx();
  if (!ac || ac.state !== "running") return;

  const t = ac.currentTime;
  const osc = ac.createOscillator();
  osc.type = "sine";
  const freq = notes[Math.abs(Number(index) || 0) % notes.length];
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.85, t + 0.1);

  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.012, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);

  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + 0.14);
};

export const playClick = () => {
  if (!isSoundOn()) return;
  click.currentTime = 0;
  click.play().catch(() => {});
};
