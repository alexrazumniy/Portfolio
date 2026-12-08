// Звуки меню.
// Наведення — м'який синтезований «дзиньк» (Web Audio, без файлів).
// Клік — ваш звук із public/sounds.
// Браузер вмикає звук лише після першого кліку чи дотику на сторінці — це нормально.
const base = import.meta.env.BASE_URL;
const click = new Audio(`${base}sounds/like_console.mp3`);
click.volume = 0.5;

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

// Ноти пентатоніки: сусідні пункти звучать по-різному, але завжди гармонійно
const notes = [659.25, 739.99, 880, 987.77, 1108.73, 1318.51];
let lastHover = 0;

export const playHover = (index = 0) => {
  if (!isSoundOn()) return;
  const now = performance.now();
  if (now - lastHover < 60) return; // не «тріщати» при швидкому проведенні
  lastHover = now;
  const ac = getCtx();
  if (!ac || ac.state !== "running") return;

  const t = ac.currentTime;
  const freq = notes[Math.abs(Number(index) || 0) % notes.length];
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.08, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);

  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 3200;

  // Основний тон + тихий обертон октавою вище — звучить як маленький дзвіночок
  [1, 2].forEach((mult, i) => {
    const osc = ac.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq * mult, t);
    const g = ac.createGain();
    g.gain.value = i === 0 ? 1 : 0.25;
    osc.connect(g).connect(filter);
    osc.start(t);
    osc.stop(t + 0.4);
  });
  filter.connect(gain).connect(ac.destination);
};

export const playClick = () => {
  if (!isSoundOn()) return;
  click.currentTime = 0;
  click.play().catch(() => {});
};
