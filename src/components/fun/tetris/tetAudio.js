// Звуки й музика «Тетріса». Мелодія — народна «Коробейники» (1861, суспільне надбання),
// аранжування власне: пульсова мелодія, бас, арпеджіо й перкусія; з рівнем темп росте.
import { createChannel } from "../../utils/arcadeAudio";

export const sfx = createChannel("tetrisSound");
export const mus = createChannel("tetrisMusic");

const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = (name) => {
  // "A4", "G#3"
  const m = /^([A-G])(#?)(\d)$/.exec(name);
  const semis = N[m[1]] + (m[2] ? 1 : 0) + (Number(m[3]) - 4) * 12 - 9;
  return 440 * Math.pow(2, semis / 12);
};

// мелодія в вісімках: [нота, тривалість]
const A = [
  ["E5", 2], ["B4", 1], ["C5", 1], ["D5", 2], ["C5", 1], ["B4", 1],
  ["A4", 2], ["A4", 1], ["C5", 1], ["E5", 2], ["D5", 1], ["C5", 1],
  ["B4", 3], ["C5", 1], ["D5", 2], ["E5", 2],
  ["C5", 2], ["A4", 2], ["A4", 4],
  [null, 1], ["D5", 2], ["F5", 1], ["A5", 2], ["G5", 1], ["F5", 1],
  ["E5", 3], ["C5", 1], ["E5", 2], ["D5", 1], ["C5", 1],
  ["B4", 2], ["B4", 1], ["C5", 1], ["D5", 2], ["E5", 2],
  ["C5", 2], ["A4", 2], ["A4", 4],
];
// акорди по тактах (корінь баса)
const BASS = ["A2", "A2", "E2", "A2", "D2", "C2", "E2", "A2"];
const THIRD = ["C4", "C4", "G#3", "C4", "F4", "E4", "G#3", "C4"];

let timer = null;
let step = 0;        // індекс вісімки в циклі (0..63)
let loops = 0;
let nextT = 0;
let melIdx = 0, melLeft = 0;
let tempo = 1;
let playing = false;
const EIGHTH = 0.2;  // секунд на вісімку при tempo=1 (150 уд/хв)

const schedule = () => {
  if (!playing || !mus.ready()) return;
  const now = mus.now();
  if (nextT < now) nextT = now + 0.05;
  while (nextT < now + 0.35) {
    const e = EIGHTH / tempo;
    const t = nextT - now;
    const bar = Math.floor(step / 8) % 8;
    const inBar = step % 8;
    // мелодія
    if (melLeft === 0) {
      const [n, d] = A[melIdx];
      melLeft = d;
      if (n) {
        const o = loops % 2 === 1 ? 0.5 : 1;
        mus.tone({ f0: hz(n) * o, dur: Math.max(0.1, d * e * 0.92), type: loops % 2 ? "triangle" : "square", vol: loops % 2 ? 0.16 : 0.055, attack: 0.008, t });
        if (loops % 4 >= 2) mus.tone({ f0: hz(n) * 1.5 * o, dur: d * e * 0.5, type: "square", vol: 0.018, t });
      }
      melIdx = (melIdx + 1) % A.length;
    }
    melLeft--;
    // бас
    const root = hz(BASS[bar]);
    if (inBar % 2 === 0) {
      const f = inBar === 2 || inBar === 6 ? root * 2 : root;
      mus.tone({ f0: f, dur: e * 1.6, type: "triangle", vol: 0.22, attack: 0.005, t });
    }
    // арпеджіо на тлі
    if (loops % 2 === 0) {
      const third = hz(THIRD[bar]);
      const arp = [third, root * 4, third * 1.5, root * 4][(inBar >> 1) % 4];
      if (inBar % 2 === 1) mus.tone({ f0: arp, dur: e * 0.7, type: "square", vol: 0.014, t });
    }
    // перкусія
    if (inBar % 4 === 0) {
      mus.tone({ f0: 160, f1: 45, dur: 0.14, vol: 0.24, t });
      mus.noise({ f0: 300, type: "lowpass", dur: 0.05, vol: 0.06, t });
    }
    if (inBar % 4 === 2) mus.noise({ f0: 3000, type: "highpass", dur: 0.12, vol: 0.07, q: 0.5, t });
    if (inBar % 2 === 1) mus.noise({ f0: 8000, type: "highpass", dur: 0.03, vol: 0.025, t });
    nextT += e;
    step++;
    if (step >= 64) { step = 0; loops++; melIdx = 0; melLeft = 0; }
  }
};

export const musicStart = () => {
  if (playing) return;
  playing = true;
  nextT = 0;
  timer = setInterval(schedule, 90);
  schedule();
};
export const musicStop = (reset = false) => {
  playing = false;
  if (timer) { clearInterval(timer); timer = null; }
  if (reset) { step = 0; loops = 0; melIdx = 0; melLeft = 0; }
};
export const setTempo = (level) => { tempo = Math.min(1.7, 1 + (level - 1) * 0.06); };
export const isPlaying = () => playing;

// ---- ефекти ----
export const move = () => sfx.tone({ f0: 330, f1: 280, dur: 0.04, type: "square", vol: 0.04 });
export const rotate = () => sfx.tone({ f0: 520, f1: 760, dur: 0.06, type: "square", vol: 0.05 });
export const hold = () => { sfx.tone({ f0: 400, f1: 700, dur: 0.1, type: "triangle", vol: 0.12 }); };
export const lock = () => { sfx.tone({ f0: 120, f1: 60, dur: 0.1, vol: 0.25 }); sfx.noise({ f0: 500, type: "lowpass", dur: 0.06, vol: 0.12 }); };
export const drop = () => { sfx.noise({ f0: 2400, f1: 200, type: "lowpass", dur: 0.16, vol: 0.2 }); sfx.tone({ f0: 180, f1: 50, dur: 0.16, vol: 0.4 }); };
export const clear = (n) => {
  const base = [523, 587, 659, 784, 1046];
  const cnt = n >= 4 ? 7 : 3 + n;
  for (let i = 0; i < cnt; i++) sfx.tone({ f0: base[i % 5] * (i >= 5 ? 2 : 1), dur: 0.14, type: "square", vol: 0.07, t: i * 0.055 });
  if (n >= 4) { sfx.noise({ f0: 6000, f1: 600, type: "lowpass", dur: 0.6, vol: 0.18 }); sfx.tone({ f0: 100, f1: 40, dur: 0.5, vol: 0.35 }); }
};
export const levelUp = () => [523, 659, 784, 1046, 1318].forEach((f, i) => sfx.tone({ f0: f, dur: 0.18, type: "triangle", vol: 0.14, t: i * 0.08 }));
export const gameOver = () => [494, 466, 440, 415, 392, 370, 349, 330].forEach((f, i) => sfx.tone({ f0: f, dur: 0.22, type: "sawtooth", vol: 0.07, t: i * 0.11 }));
export const pause = (on) => sfx.tone({ f0: on ? 440 : 660, f1: on ? 330 : 880, dur: 0.12, type: "triangle", vol: 0.12 });
export const beep = () => sfx.tone({ f0: 880, dur: 0.08, type: "square", vol: 0.06 });
