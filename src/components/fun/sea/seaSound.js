// Звуки «Морського бою»: усе синтезується на льоту, без файлів.
import { createChannel } from "../../utils/arcadeAudio";

export const ch = createChannel("seaBattleSound");

let runNodes = null;
let ambNodes = null;

const loopNoise = (fType, freq, vol) => {
  const ac = ch.ac();
  const s = ac.createBufferSource();
  s.buffer = ch.buffer();
  s.loop = true;
  const f = ac.createBiquadFilter();
  f.type = fType;
  f.frequency.value = freq;
  const g = ac.createGain();
  g.gain.value = 0.0001;
  g.gain.setTargetAtTime(vol, ac.currentTime, 0.15);
  s.connect(f).connect(g).connect(ch.out());
  s.start();
  return { s, f, g };
};
const stopNode = (n) => {
  if (!n) return;
  const ac = ch.ac();
  n.g.gain.setTargetAtTime(0.0001, ac.currentTime, 0.08);
  n.stop = () => { try { n.s.stop(ac.currentTime + 0.4); } catch { /* вже зупинено */ } };
  n.stop();
};

// глухий шум моря на тлі
export const ambient = (on) => {
  if (!on) { if (ambNodes) { ambNodes.lfo.stop(); ambNodes.motor.stop(); stopNode(ambNodes); ambNodes = null; } return; }
  if (ambNodes || !ch.ready()) return;
  ambNodes = loopNoise("lowpass", 420, 0.05);
  const ac = ch.ac();
  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.12;
  const lg = ac.createGain();
  lg.gain.value = 0.03;
  lfo.connect(lg).connect(ambNodes.g.gain);
  lfo.start();
  ambNodes.lfo = lfo;
  // мотор, що тягне ланцюг із кораблями
  const motor = ac.createOscillator();
  motor.type = "triangle";
  motor.frequency.value = 50;
  const mg = ac.createGain();
  mg.gain.value = 0.025;
  motor.connect(mg).connect(ch.out());
  motor.start();
  ambNodes.motor = motor;
};

// гвинт торпеди: низьке дзижчання з тремоло, поки торпеда у воді
export const run = (on) => {
  if (!on) {
    if (runNodes) {
      stopNode(runNodes.n);
      try { runNodes.o.stop(ch.ac().currentTime + 0.4); runNodes.lfo.stop(ch.ac().currentTime + 0.4); } catch { /* */ }
      runNodes = null;
    }
    return;
  }
  if (runNodes || !ch.ready()) return;
  const ac = ch.ac();
  const n = loopNoise("bandpass", 700, 0.035);
  const o = ac.createOscillator();
  o.type = "sawtooth";
  o.frequency.value = 74;
  const lp = ac.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 380;
  const g = ac.createGain();
  g.gain.value = 0.0001;
  g.gain.setTargetAtTime(0.045, ac.currentTime, 0.1);
  const lfo = ac.createOscillator();
  lfo.frequency.value = 19;
  const lg = ac.createGain();
  lg.gain.value = 0.02;
  lfo.connect(lg).connect(g.gain);
  o.connect(lp).connect(g).connect(ch.out());
  o.start();
  lfo.start();
  runNodes = { n, o, lfo };
};

export const launch = () => {
  ch.noise({ f0: 400, f1: 2200, dur: 0.32, q: 1.2, vol: 0.28 });
  ch.tone({ f0: 150, f1: 48, dur: 0.3, vol: 0.55 });
  ch.tone({ f0: 880, f1: 600, dur: 0.05, type: "square", vol: 0.035 });
  ch.noise({ f0: 6000, dur: 0.05, vol: 0.12, q: 4, t: 0.02 });
};

export const explode = (size = 1) => {
  ch.noise({ f0: 3200, f1: 160, type: "lowpass", dur: 1.3, vol: 0.7 * size, attack: 0.004 });
  ch.tone({ f0: 95, f1: 26, dur: 1.0, vol: 0.9 * size, attack: 0.004 });
  ch.tone({ f0: 52, f1: 30, dur: 1.5, type: "triangle", vol: 0.45 * size, t: 0.05 });
  for (let i = 0; i < 9; i++) {
    ch.noise({ f0: 1800 + Math.random() * 3200, dur: 0.05 + Math.random() * 0.06, q: 3, vol: 0.14 * (1 - i / 11), t: 0.08 + i * 0.07 + Math.random() * 0.04 });
  }
};

// гідролокатор: рівний тон близько 530 Гц, як у записі автомата
export const sonar = () => {
  ch.tone({ f0: 530, dur: 0.95, vol: 0.05, attack: 0.05 });
  ch.tone({ f0: 532, dur: 1.5, vol: 0.016, attack: 0.3, t: 0.45 });
};
// реле, що вмикає й вимикає лампи в ящику
export const relay = (on) => {
  ch.noise({ f0: on ? 2600 : 1700, dur: 0.035, q: 2, vol: 0.22, attack: 0.001 });
  ch.tone({ f0: on ? 190 : 130, f1: 70, dur: 0.07, vol: 0.25, attack: 0.001 });
};
// монета дзенькає об щиток, котиться жолобом і падає в касу
export const coin = () => {
  [[0, 3100, 0.07], [0.09, 2700, 0.05], [0.3, 3400, 0.06], [0.38, 2900, 0.04], [0.55, 2300, 0.07]].forEach(([t, f, vol]) => {
    ch.tone({ f0: f, dur: 0.16, vol, attack: 0.001, t }); ch.tone({ f0: f * 1.52, dur: 0.1, vol: vol * 0.6, attack: 0.001, t });
  });
  ch.noise({ f0: 900, dur: 0.06, vol: 0.2, t: 0.56, attack: 0.001 });
};
export const miss = () => ch.noise({ f0: 500, f1: 180, type: "lowpass", dur: 0.4, vol: 0.14, attack: 0.02 });
export const over = () => [523, 440, 349, 262].forEach((f, i) => ch.tone({ f0: f, dur: 0.28, type: "sawtooth", vol: 0.07, t: i * 0.2 }));
export const record = () => [523, 659, 784, 1046, 1318].forEach((f, i) => ch.tone({ f0: f, dur: 0.22, type: "triangle", vol: 0.12, t: i * 0.1 }));
export const empty = () => ch.tone({ f0: 180, f1: 120, dur: 0.1, type: "square", vol: 0.05 });
export const stopAll = () => { run(false); ambient(false); };
