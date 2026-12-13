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


// Справжні записані звуки (mp3, src/assets/sounds). Джерела й ліцензії — у README.
import sndSwitchOn from "../../assets/sounds/switch-on.mp3";
import sndSwitchOff from "../../assets/sounds/switch-off.mp3";
import sndPop from "../../assets/sounds/pop.mp3";
import sndCrumple from "../../assets/sounds/crumple.mp3";
import sndPageFlip from "../../assets/sounds/page-flip.mp3";
import sndDoorCreak from "../../assets/sounds/door-creak.mp3";
import sndSwitchSoft from "../../assets/sounds/switch-soft.mp3";
import sndGear1 from "../../assets/sounds/gear-1.mp3";
import sndGear2 from "../../assets/sounds/gear-2.mp3";
import sndDartThunk from "../../assets/sounds/dart-thunk.mp3";
import sndOuch from "../../assets/sounds/ouch.mp3";
import sndWoodCrack from "../../assets/sounds/wood-crack.mp3";
const SAMPLE_URL = { dartThunk: sndDartThunk, ouch: sndOuch, woodCrack: sndWoodCrack, switchOn: sndSwitchOn, switchOff: sndSwitchOff, pop: sndPop, crumple: sndCrumple, pageFlip: sndPageFlip, doorCreak: sndDoorCreak, switchSoft: sndSwitchSoft, gear1: sndGear1, gear2: sndGear2 };
const samples = {}; // name -> AudioBuffer | Promise | null (не вдалося)
const loadSample = (ac, name) => {
  if (samples[name] !== undefined) return samples[name];
  samples[name] = fetch(SAMPLE_URL[name])
    .then((r) => r.arrayBuffer())
    .then((b) => new Promise((ok, no) => ac.decodeAudioData(b, ok, no)))
    .then((buf) => (samples[name] = buf))
    .catch(() => (samples[name] = null));
  return samples[name];
};
// Завантажуємо заздалегідь після першої взаємодії, щоб перший звук не запізнювався
const preloadSamples = () => {
  const ac = getCtx();
  if (ac) Object.keys(SAMPLE_URL).forEach((n) => loadSample(ac, n));
};
["pointerdown", "keydown", "touchstart"].forEach((type) =>
  window.addEventListener(type, preloadSamples, { once: true, passive: true })
);
// Повертає false, якщо файл не завантажився — тоді грає синтезований запасний варіант
const playSample = (name, { vol = 0.6, rate = 1, delay = 0 } = {}) => {
  if (!isSoundOn()) return true;
  const ac = getCtx();
  if (!ac) return false;
  const buf = loadSample(ac, name);
  if (buf === null) return false;
  const go = (b) => {
    if (!b) return;
    if (ac.state !== "running") { ac.resume().then(() => ac.state === "running" && go(b)).catch(() => {}); return; }
    const src = ac.createBufferSource();
    src.buffer = b;
    src.playbackRate.value = rate;
    const g = ac.createGain();
    g.gain.value = vol;
    src.connect(g).connect(ac.destination);
    src.start(ac.currentTime + delay);
  };
  if (buf instanceof Promise) buf.then(go);
  else go(buf);
  return true;
};

// легке клацання вимикача (запис): відчинення дверей, виїзд меню
export const playLightClick = () => { if (!playSample("switchOn", { vol: 0.25 })) playSoftClick(true); };
// клацання шестерень котушки (запис годинникового механізму), по черзі «тік» і «так»
export const playGear = (n = 0) => { playSample(n % 2 ? "gear2" : "gear1", { vol: n % 2 ? 0.16 : 0.34, rate: 1.1 + Math.random() * 0.15 }); };
// шелест аркуша, що перегортається
export const playPageFlip = () => { playSample("pageFlip", { vol: 0.45 }); };
// скрип старих дверей (запис)
export const playDoorCreak = (vol = 0.28) => playSample("doorCreak", { vol });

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
  if (playSample("crumple", { vol: 0.5 })) return;
  const ac = getCtx();
  if (!ac || ac.state !== "running") return;
  const t = ac.currentTime;
  for (let k = 0; k < 4; k++) {
    noiseHit(ac, t + k * 0.035 + Math.random() * 0.02, { freq: 2400 + Math.random() * 1600, q: 1.2, vol: 0.018, dur: 0.05, type: "bandpass" });
  }
};

// Скрип дверцят: імітація «stick-slip» — серія дрібних клацань (тертя завіси),
// частота яких пливе, пропущена через вузькі резонанси дерева/металу.
// Буфер синтезується в пам'яті, тож звучить як справжній скрип, а не гудіння.
const creakBuffer = (ac, dur, curve) => {
  const sr = ac.sampleRate;
  const n = Math.floor(sr * dur);
  const buf = ac.createBuffer(1, n, sr);
  const d = buf.getChannelData(0);
  let t = 0;
  while (t < dur) {
    const k = t / dur;
    const rate = curve(k) * (0.85 + Math.random() * 0.3); // клацань за секунду
    const amp = Math.sin(Math.PI * Math.min(1, k * 1.15)) * (0.6 + Math.random() * 0.4);
    const i0 = Math.floor(t * sr);
    const len = Math.floor(sr * 0.004);
    for (let j = 0; j < len && i0 + j < n; j++) {
      d[i0 + j] += amp * Math.exp(-j / (len * 0.25)) * (Math.random() * 2 - 1);
    }
    t += 1 / rate;
  }
  return buf;
};

let creakNode = null; // поточний скрип — щоб звуки не накладались
let creakUntil = 0;

const playCreakBuf = (ac, dur, curve, vol, resonances) => {
  const t = ac.currentTime + 0.01;
  if (creakNode) {
    try {
      creakNode.g.gain.cancelScheduledValues(t);
      creakNode.g.gain.setTargetAtTime(0.0001, t, 0.02);
      creakNode.src.stop(t + 0.08);
    } catch { /* вже зупинено */ }
  }
  const src = ac.createBufferSource();
  src.buffer = creakBuffer(ac, dur, curve);
  const g = ac.createGain();
  g.gain.setValueAtTime(vol, t);
  const hp = ac.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 600;
  src.connect(hp);
  resonances.forEach(([f, q, v]) => {
    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = f * (0.95 + Math.random() * 0.1);
    bp.Q.value = q;
    const bg = ac.createGain();
    bg.gain.value = v;
    hp.connect(bp).connect(bg).connect(g);
  });
  g.connect(ac.destination);
  src.start(t);
  creakNode = { src, g };
  creakUntil = performance.now() + dur * 1000;
  src.onended = () => { if (creakNode && creakNode.src === src) creakNode = null; };
};

// Наведення на прев'ю — короткий тихий писк завіси
let lastCreak = 0;
export const playCreak = () => {
  if (!isSoundOn()) return;
  const now = performance.now();
  if (now - lastCreak < 600 || now < creakUntil) return; // не перебиваємо інший скрип
  lastCreak = now;
  const ac = getCtx();
  if (!ac || ac.state !== "running") return;
  playCreakBuf(ac, 0.2, (k) => 140 + 260 * k, 0.5, [[1500, 9, 1], [2600, 12, 0.6]]);
};

// Ніжний дотик при наведенні на картки: тихий тонкий «тук» з м'яким хвостиком, без різких частот
let lastTouch = 0;
export const playTouch = () => {
  if (!isSoundOn()) return;
  const now = performance.now();
  if (now - lastTouch < 250) return;
  lastTouch = now;
  const ac = getCtx();
  if (!ac || ac.state !== "running") return;
  const t = ac.currentTime + 0.005;
  const f = 330 + Math.random() * 40;
  const lp = ac.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 900;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.03, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
  lp.connect(g).connect(ac.destination);
  [[1, 1], [1.5, 0.35]].forEach(([m, v]) => {
    const o = ac.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(f * m, t);
    o.frequency.exponentialRampToValueAtTime(f * m * 0.9, t + 0.2);
    const og = ac.createGain();
    og.gain.value = v;
    o.connect(og).connect(lp);
    o.start(t);
    o.stop(t + 0.24);
  });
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

// Клік по проєкту — довгий скрип дверцят, що відчиняються (перебиває короткий писк)
export const playDoor = () => {
  if (!isSoundOn()) return;
  const ac = getCtx();
  if (!ac) return;
  if (ac.state !== "running") {
    ac.resume().then(() => ac.state === "running" && playDoor()).catch(() => {});
    return;
  }
  lastCreak = performance.now();
  // коротко й реалістично: ручка клацнула, завіси коротко рипнули
  playLatch();
  setTimeout(() => {
    playCreakBuf(
      ac,
      0.42,
      (k) => 50 + 170 * Math.sin(Math.PI * Math.pow(k, 0.75)),
      0.4,
      [[560, 7, 1], [950, 9, 0.6], [1600, 11, 0.25]]
    );
  }, 150);
};

// Квадратик буцнули — короткий пружний «тюк»
// дерев'яний кубик: глухі «тук» на кожну грань, що перекочується, все тихіше
const knock = (ac, t, vol) => {
  noiseHit(ac, t, { freq: 2300, q: 6, vol: vol * 0.9, dur: 0.025, type: "bandpass" });
  [[740, 1], [1310, 0.5], [2050, 0.25]].forEach(([f, k]) => {
    const o = ac.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(f * (0.97 + Math.random() * 0.06), t);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol * k, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + 0.08);
  });
};

export const playKick = (turns = 2, level = 1) => {
  if (!isSoundOn()) return;
  const ac = getCtx();
  if (!ac || ac.state !== "running") return;
  let t = ac.currentTime + 0.005;
  let gap = 0.13;
  let vol = 0.05 * level;
  for (let i = 0; i <= turns; i++) {
    knock(ac, t, vol);
    t += gap;
    gap *= 1.35; // кожен наступний перекат повільніший
    vol *= 0.6;
  }
};

// клацання дверної ручки й засувки: метал «клік-клак»
export const playLatch = () => {
  if (!isSoundOn()) return;
  const ac = getCtx();
  if (!ac) return;
  if (ac.state !== "running") {
    ac.resume().then(() => ac.state === "running" && playLatch()).catch(() => {});
    return;
  }
  const t = ac.currentTime + 0.005;
  const ping = (at, f, vol, dur) => {
    noiseHit(ac, at, { freq: f * 1.6, q: 9, vol: vol, dur: 0.02, type: "bandpass" });
    [[f, 1], [f * 2.76, 0.4]].forEach(([fr, k]) => {
      const o = ac.createOscillator();
      o.type = "sine";
      o.frequency.setValueAtTime(fr, at);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(vol * k, at + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      o.connect(g).connect(ac.destination);
      o.start(at);
      o.stop(at + dur + 0.02);
    });
  };
  ping(t, 1300, 0.03, 0.05);        // ручка пішла вниз — м'який «клік»
  ping(t + 0.12, 820, 0.04, 0.08);  // засувка вийшла — глухий «клак»
};

// відчинення дверей кабінету: м'який низький скрип завіс + тихий шелест повітря
export const playDoorOpen = () => {
  if (!isSoundOn()) return;
  const ac = getCtx();
  if (!ac || ac.state !== "running") return;
  lastCreak = performance.now();
  playCreakBuf(
    ac,
    0.75,
    (k) => 45 + 120 * Math.sin(Math.PI * Math.pow(k, 0.7)),
    0.35,
    [[520, 7, 1], [880, 9, 0.6], [1400, 10, 0.25]]
  );
  // повітря, що зрушило разом із дверима
  const t = ac.currentTime + 0.05;
  const src = ac.createBufferSource();
  src.buffer = getNoise(ac);
  const lp = ac.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(300, t);
  lp.frequency.linearRampToValueAtTime(900, t + 0.35);
  lp.frequency.linearRampToValueAtTime(250, t + 0.8);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.035, t + 0.3);
  g.gain.linearRampToValueAtTime(0.0001, t + 0.85);
  src.connect(lp).connect(g).connect(ac.destination);
  src.start(t);
  src.stop(t + 0.9);
};

// м'яке приємне клацання дверей: вхід — трохи вище, вихід — нижче
export const playSoftClick = (enter = true) => {
  if (!isSoundOn()) return;
  const ac = getCtx();
  if (!ac) return;
  if (ac.state !== "running") {
    ac.resume().then(() => ac.state === "running" && playSoftClick(enter)).catch(() => {});
    return;
  }
  const t = ac.currentTime + 0.005;
  const tick = (at, f, vol) => {
    const o = ac.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(f, at);
    o.frequency.exponentialRampToValueAtTime(f * 0.6, at + 0.06);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.07);
    o.connect(g).connect(ac.destination);
    o.start(at);
    o.stop(at + 0.08);
  };
  if (enter) {
    tick(t, 900, 0.03);
    tick(t + 0.09, 1250, 0.022);
  } else {
    tick(t, 1100, 0.022);
    tick(t + 0.09, 760, 0.03);
  }
};

// старовинний тумблер: тугий металевий «клац» із глухим відгуком корпусу
export const playSwitch = (on = true) => {
  if (!isSoundOn()) return;
  if (playSample(on ? "switchOn" : "switchOff", { vol: 0.32 })) return;
  const ac = getCtx();
  if (!ac || ac.state !== "running") return;
  const t = ac.currentTime + 0.005;
  // пружина взводиться — тихий шерех
  noiseHit(ac, t, { freq: 5200, q: 2, vol: 0.012, dur: 0.03, type: "bandpass" });
  // клацання контакту
  const c = t + 0.035;
  noiseHit(ac, c, { freq: on ? 3400 : 2900, q: 5, vol: 0.09, dur: 0.012, type: "bandpass" });
  noiseHit(ac, c + 0.004, { freq: 1700, q: 3, vol: 0.05, dur: 0.025, type: "bandpass" });
  // глухий відгук бакелітового корпусу
  const o = ac.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(on ? 240 : 200, c);
  o.frequency.exponentialRampToValueAtTime(110, c + 0.06);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, c);
  g.gain.exponentialRampToValueAtTime(0.06, c + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, c + 0.08);
  o.connect(g).connect(ac.destination);
  o.start(c);
  o.stop(c + 0.1);
};

// дартс: свист дротика в повітрі
export const playDartThrow = () => {
  if (!isSoundOn()) return;
  const ac = getCtx();
  if (!ac || ac.state !== "running") return;
  const t = ac.currentTime + 0.005;
  const src = ac.createBufferSource();
  src.buffer = getNoise(ac);
  const bp = ac.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 3;
  bp.frequency.setValueAtTime(900, t);
  bp.frequency.exponentialRampToValueAtTime(2600, t + 0.28);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.05, t + 0.2);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
  src.connect(bp).connect(g).connect(ac.destination);
  src.start(t);
  src.stop(t + 0.34);
};

// дартс: глухий «тук» у мішень (або тихіше — повз)
export const playDartHit = (hit = true) => {
  if (!isSoundOn()) return;
  const ac = getCtx();
  if (!ac || ac.state !== "running") return;
  const t = ac.currentTime + 0.005;
  noiseHit(ac, t, { freq: hit ? 700 : 1800, q: 2, vol: hit ? 0.09 : 0.03, dur: 0.05, type: "bandpass" });
  const o = ac.createOscillator();
  o.type = "triangle";
  o.frequency.setValueAtTime(hit ? 180 : 320, t);
  o.frequency.exponentialRampToValueAtTime(70, t + 0.12);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(hit ? 0.08 : 0.02, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + 0.18);
};

// дартс: влучання в яблучко — глухий удар і «ай!»
export const playDartBull = () => {
  if (!isSoundOn()) return;
  if (!playSample("dartThunk", { vol: 0.7 })) playDartHit(true);
  playSample("ouch", { vol: 0.55, delay: 0.12, rate: 0.96 + Math.random() * 0.1 });
};
// дартс: промах — дротик ламається, короткий хруст дерева
export const playDartBreak = () => {
  if (!isSoundOn()) return;
  if (!playSample("woodCrack", { vol: 0.6, rate: 0.95 + Math.random() * 0.15 })) playDartHit(false);
};

// стікер лопнув: «чпок» — короткий удар повітря з пружним хвостиком
export const playPop = () => {
  if (!isSoundOn()) return;
  if (playSample("pop", { vol: 0.55, rate: 0.95 + Math.random() * 0.1 })) return;
  const ac = getCtx();
  if (!ac || ac.state !== "running") return;
  const t = ac.currentTime + 0.005;
  noiseHit(ac, t, { freq: 1400, q: 0.8, vol: 0.14, dur: 0.03, type: "bandpass" });
  const o = ac.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(520, t);
  o.frequency.exponentialRampToValueAtTime(90, t + 0.09);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.12, t + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + 0.14);
};

// стікер надувається: висхідний повітряний шум
export const playInflate = () => {
  if (!isSoundOn()) return;
  const ac = getCtx();
  if (!ac || ac.state !== "running") return;
  const t = ac.currentTime + 0.005;
  const src = ac.createBufferSource();
  src.buffer = getNoise(ac);
  const bp = ac.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 6;
  bp.frequency.setValueAtTime(300, t);
  bp.frequency.exponentialRampToValueAtTime(1400, t + 0.38);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.03, t + 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
  src.connect(bp).connect(g).connect(ac.destination);
  src.start(t);
  src.stop(t + 0.4);
};

// перемотка плівки у фотоапараті: сухий металевий «тр-клац» зубчика
export const playFilmAdvance = (speed = 1) => {
  if (!isSoundOn()) return;
  const ac = getCtx();
  if (!ac || ac.state !== "running") return;
  const t = ac.currentTime + 0.002;
  const click = (at, f, v, d) => {
    const len = Math.floor(ac.sampleRate * d);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = f;
    bp.Q.value = 6;
    const g = ac.createGain();
    g.gain.value = v;
    src.connect(bp).connect(g).connect(ac.destination);
    src.start(at);
  };
  const vol = Math.min(1, 0.6 + speed * 0.15) * 0.45;
  click(t, 3200, 0.22 * vol, 0.018);
  click(t + 0.028, 2100, 0.16 * vol, 0.025);
};

// скрип старих дверей: «стік-слип» завіси — нерівні поштовхи тону, що повільно пливе вгору-вниз,
// пропущені через дерев'яні резонанси; на початку клацає клямка
const oldDoorBuffer = (ac, dur) => {
  const sr = ac.sampleRate;
  const len = Math.floor(sr * dur);
  const buf = ac.createBuffer(1, len, sr);
  const ch = buf.getChannelData(0);
  let phase = 0, pulse = 0, env = 0, nextPulse = 0;
  const wob = Math.random() * 6;
  for (let i = 0; i < len; i++) {
    const t = i / sr, k = t / dur;
    // висота скрипу: піднімається, «спотикається», опускається
    const f0 = 210 + 260 * Math.sin(Math.PI * Math.pow(k, 0.8)) + 35 * Math.sin(t * 9 + wob) + 18 * Math.sin(t * 31);
    phase += (2 * Math.PI * f0) / sr;
    // поштовхи тертя 22–60 разів на секунду, з випадковою силою
    if (i >= nextPulse) {
      const rate = 22 + 38 * Math.sin(Math.PI * k) + Math.random() * 10;
      nextPulse = i + Math.floor(sr / rate);
      pulse = 0.5 + Math.random() * 0.5;
    }
    env = env * 0.9975 + pulse * 0.0025;
    pulse *= 0.993;
    let v = 0;
    for (let h = 1; h <= 7; h++) v += Math.sin(phase * h + h) / (h * 0.9);
    // загальна огинаюча: м'який вхід, хвилі сили, згасання
    const swell = Math.min(1, k * 8) * Math.pow(1 - k, 1.3) * (0.75 + 0.25 * Math.sin(t * 13 + wob));
    ch[i] = v * env * swell * 0.9 + (Math.random() * 2 - 1) * env * swell * 0.08;
  }
  return buf;
};

export const playOldDoor = () => {
  if (!isSoundOn()) return;
  if (playSample("doorCreak", { vol: 0.32 })) return;
  const ac = getCtx();
  if (!ac) return;
  if (ac.state !== "running") {
    ac.resume().then(() => ac.state === "running" && playOldDoor()).catch(() => {});
    return;
  }
  lastCreak = performance.now() + 1200;
  playLatch();
  const t = ac.currentTime + 0.12;
  const src = ac.createBufferSource();
  src.buffer = oldDoorBuffer(ac, 1.05);
  const out = ac.createGain();
  out.gain.value = 0.22;
  // дерев'яне полотно й металева завіса
  [[520, 1.4, 1], [1150, 2.2, 0.7], [2300, 3.5, 0.35]].forEach(([f, q, v]) => {
    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = f;
    bp.Q.value = q;
    const g = ac.createGain();
    g.gain.value = v;
    src.connect(bp).connect(g).connect(out);
  });
  const lp = ac.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 3800;
  out.connect(lp).connect(ac.destination);
  src.start(t);
};

// ялинкова кулька: скляний «дзинь» — неспівмірні обертони дзвоника, кожна кулька — своя нота (пентатоніка)
const CHIME = [784, 880, 1046.5, 1174.7, 1318.5, 1568, 1760, 2093, 2349.3, 2637, 3136, 3520, 4186, 4698.6, 5274];
let lastChime = 0;
export const playChime = (i = 0) => {
  if (!isSoundOn()) return;
  const ac = getCtx();
  if (!ac) return;
  if (ac.state !== "running") { ac.resume().then(() => ac.state === "running" && playChime(i)).catch(() => {}); return; }
  const now = performance.now();
  if (now - lastChime < 35) return;
  lastChime = now;
  const f = CHIME[i % CHIME.length] * 0.5;
  const t = ac.currentTime + 0.003;
  const out = ac.createGain();
  out.gain.value = 0.05;
  out.connect(ac.destination);
  [[1, 1, 1.6], [2.76, 0.45, 0.7], [5.4, 0.22, 0.35], [8.93, 0.1, 0.18]].forEach(([m, vol, dur]) => {
    const o = ac.createOscillator();
    o.type = "sine";
    o.frequency.value = f * m;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + dur + 0.05);
  });
  // легкий скляний «цок» на початку
  noiseHit(ac, t, { freq: 6000, q: 3, vol: 0.03, dur: 0.015, type: "bandpass" });
};

// «постукати»: три стуки по дереву
export const playKnock = () => {
  if (!isSoundOn()) return;
  const ac = getCtx();
  if (!ac) return;
  if (ac.state !== "running") { ac.resume().then(() => ac.state === "running" && playKnock()).catch(() => {}); return; }
  const t = ac.currentTime + 0.01;
  [0, 0.17, 0.3].forEach((d, k) => knock(ac, t + d, k === 2 ? 0.1 : 0.13));
};

// ялинка: тихий шелест дрібного дощику (шум з високим фільтром та випадковими краплями)
let lastRain = 0;
export const playRain = () => {
  if (!isSoundOn()) return;
  const ac = getCtx();
  if (!ac || ac.state !== "running") return;
  const now = performance.now();
  if (now - lastRain < 900) return;
  lastRain = now;
  const t = ac.currentTime + 0.01;
  const dur = 0.9;
  const src = ac.createBufferSource();
  src.buffer = getNoise(ac);
  src.loop = true;
  const hp = ac.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 2500;
  const bp = ac.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 5200;
  bp.Q.value = 0.7;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.035, t + 0.15);
  // «крапання»: неглибокі хвильки гучності
  for (let i = 1; i < 9; i++) g.gain.linearRampToValueAtTime(0.012 + Math.random() * 0.025, t + 0.15 + i * 0.07);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(hp).connect(bp).connect(g).connect(ac.destination);
  src.start(t, Math.random() * 0.2);
  src.stop(t + dur + 0.05);
};

// кубики-рожиці: тихе «хі-хі-хі» — три коротких писклявих звуки з тремтінням
export const playGiggle = (vol = 1) => {
  if (!isSoundOn()) return;
  const ac = getCtx();
  if (!ac || ac.state !== "running") return;
  const t0 = ac.currentTime + 0.02;
  [0, 0.13, 0.26, 0.42].forEach((dt, k) => {
    const t = t0 + dt;
    const o = ac.createOscillator();
    o.type = "triangle";
    const base = 620 + k * 40 + Math.random() * 40;
    o.frequency.setValueAtTime(base, t);
    o.frequency.exponentialRampToValueAtTime(base * 1.45, t + 0.07);
    const vib = ac.createOscillator();
    vib.frequency.value = 38;
    const vg = ac.createGain();
    vg.gain.value = 18;
    vib.connect(vg).connect(o.frequency);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime((0.045 - k * 0.006) * vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
    o.connect(g).connect(ac.destination);
    o.start(t); vib.start(t);
    o.stop(t + 0.1); vib.stop(t + 0.1);
  });
};

// кубики розсипаються, як доміно: серія коротких сухих «клацань» з наростаючим темпом, потім дрібний дрібот
export const playDominoes = () => {
  if (!isSoundOn()) return;
  const ac = getCtx();
  if (!ac || ac.state !== "running") return;
  const t0 = ac.currentTime + 0.01;
  const times = [0, 0.09, 0.17, 0.24, 0.3, 0.35, 0.39, 0.43, 0.5, 0.56, 0.64, 0.7, 0.8];
  times.forEach((dt, k) => {
    const t = t0 + dt;
    const len = 0.05;
    const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * len), ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let n = 0; n < d.length; n++) d[n] = (Math.random() * 2 - 1) * Math.pow(1 - n / d.length, 3);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1500 + Math.random() * 1800;
    bp.Q.value = 2.2;
    const g = ac.createGain();
    g.gain.value = (k < 8 ? 0.55 : 0.3) * (0.7 + Math.random() * 0.3);
    src.connect(bp).connect(g).connect(ac.destination);
    src.start(t);
  });
};
