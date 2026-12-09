// Звуки меню.
// Наведення — тихий синтезований «цок» (Web Audio, без файлів).
// Браузер вмикає звук лише після першого кліку чи дотику на сторінці — це нормально.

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
  gain.gain.exponentialRampToValueAtTime(0.008, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);

  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + 0.14);
};

// Клік — м'який синтезований «тук» замість різкого семплу
export const playClick = () => {
  if (!isSoundOn()) return;
  const ac = getCtx();
  if (!ac || ac.state !== "running") return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(420, t);
  osc.frequency.exponentialRampToValueAtTime(260, t + 0.08);
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.03, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + 0.12);
};

// Шум для «кроків» і «жмакання»
let noiseBuf = null;
const getNoise = (ac) => {
  if (noiseBuf) return noiseBuf;
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.4, ac.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noiseBuf;
};

const noiseHit = (ac, at, { freq = 380, q = 0.8, vol = 0.05, dur = 0.09, type = "lowpass" } = {}) => {
  const src = ac.createBufferSource();
  src.buffer = getNoise(ac);
  const f = ac.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  src.connect(f).connect(g).connect(ac.destination);
  src.start(at, Math.random() * 0.2);
  src.stop(at + dur + 0.02);
};

// Перехід між сторінками — два тихі кроки
export const playSteps = () => {
  if (!isSoundOn()) return;
  const ac = getCtx();
  if (!ac || ac.state !== "running") return;
  const t = ac.currentTime + 0.02;
  noiseHit(ac, t, { freq: 320, vol: 0.06, dur: 0.1 });
  noiseHit(ac, t + 0.24, { freq: 280, vol: 0.05, dur: 0.1 });
};

// Стікер жмакнули — шурхіт паперу
export const playCrumple = () => {
  if (!isSoundOn()) return;
  const ac = getCtx();
  if (!ac || ac.state !== "running") return;
  const t = ac.currentTime;
  for (let k = 0; k < 4; k++) {
    noiseHit(ac, t + k * 0.035 + Math.random() * 0.02, { freq: 2400 + Math.random() * 1600, q: 1.2, vol: 0.018, dur: 0.05, type: "bandpass" });
  }
};
