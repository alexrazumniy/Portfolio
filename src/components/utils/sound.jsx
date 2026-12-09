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

// Наведення на прев'ю проєкту — ледь чутний скрип, наче піднімаєш щось старе.
// Імітація «stick-slip»: серія дрібних імпульсів, частота яких повільно пливе,
// пропущена через смуговий фільтр «дерев'яного» тембру.
let lastCreak = 0;
export const playCreak = () => {
  if (!isSoundOn()) return;
  const now = performance.now();
  if (now - lastCreak < 700) return;
  lastCreak = now;
  const ac = getCtx();
  if (!ac || ac.state !== "running") return;

  const t = ac.currentTime + 0.01;
  const dur = 0.42 + Math.random() * 0.12;
  const base = 70 + Math.random() * 25;

  const osc = ac.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(base, t);
  osc.frequency.linearRampToValueAtTime(base * 1.35, t + dur * 0.45);
  osc.frequency.linearRampToValueAtTime(base * 1.1, t + dur);

  // нерівне «тремтіння» тертя
  const wob = ac.createOscillator();
  wob.frequency.value = 9 + Math.random() * 5;
  const wobGain = ac.createGain();
  wobGain.gain.value = base * 0.12;
  wob.connect(wobGain).connect(osc.frequency);

  const bp = ac.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 900 + Math.random() * 300;
  bp.Q.value = 3.5;
  const lp = ac.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 2200;

  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.022, t + 0.06);
  g.gain.setValueAtTime(0.02, t + dur * 0.6);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

  osc.connect(bp).connect(lp).connect(g).connect(ac.destination);
  osc.start(t);
  wob.start(t);
  osc.stop(t + dur + 0.05);
  wob.stop(t + dur + 0.05);
};

// Бокові кнопки — маленький «бульк» при відпусканні (бульбашка: тон швидко злітає вгору)
export const playBubble = () => {
  if (!isSoundOn()) return;
  const ac = getCtx();
  if (!ac || ac.state !== "running") return;
  const t = ac.currentTime + 0.005;
  const f0 = 260 + Math.random() * 60;
  const osc = ac.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(f0, t);
  osc.frequency.exponentialRampToValueAtTime(f0 * 3.2, t + 0.07);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.045, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + 0.12);
};

// Клік по проєкту у вебісторії — довший скрип дверей, що відчиняються, і м'який стук наприкінці
export const playDoor = () => {
  if (!isSoundOn()) return;
  const ac = getCtx();
  if (!ac) return;
  if (ac.state !== "running") {
    ac.resume().then(() => ac.state === "running" && playDoor()).catch(() => {});
    return;
  }
  const t = ac.currentTime + 0.01;
  const dur = 1.05;
  const base = 55 + Math.random() * 15;

  const osc = ac.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(base, t);
  osc.frequency.linearRampToValueAtTime(base * 1.6, t + 0.35);
  osc.frequency.linearRampToValueAtTime(base * 1.25, t + 0.7);
  osc.frequency.linearRampToValueAtTime(base * 1.7, t + dur);

  const wob = ac.createOscillator();
  wob.frequency.value = 6 + Math.random() * 3;
  const wobGain = ac.createGain();
  wobGain.gain.value = base * 0.18;
  wob.connect(wobGain).connect(osc.frequency);

  const bp = ac.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 750 + Math.random() * 250;
  bp.Q.value = 4;
  const lp = ac.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 2400;

  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.03, t + 0.08);
  g.gain.setValueAtTime(0.028, t + dur * 0.7);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

  osc.connect(bp).connect(lp).connect(g).connect(ac.destination);
  osc.start(t);
  wob.start(t);
  osc.stop(t + dur + 0.05);
  wob.stop(t + dur + 0.05);
  // двері вперлися — глухий тихий стук
  noiseHit(ac, t + dur - 0.02, { freq: 180, vol: 0.05, dur: 0.12 });
};

// Квадратик буцнули — короткий пружний «тюк»
export const playKick = () => {
  if (!isSoundOn()) return;
  const ac = getCtx();
  if (!ac || ac.state !== "running") return;
  const t = ac.currentTime + 0.005;
  noiseHit(ac, t, { freq: 900, q: 1.5, vol: 0.04, dur: 0.05, type: "bandpass" });
  const osc = ac.createOscillator();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(520, t);
  osc.frequency.exponentialRampToValueAtTime(180, t + 0.12);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.03, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + 0.16);
};
