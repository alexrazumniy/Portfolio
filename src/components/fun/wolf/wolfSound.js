// Власні сигнали гри, синтезовані в браузері: м'які електронні ноти в одному ладу (до-мажорна пентатоніка).
import { createChannel } from "../../utils/arcadeAudio";

export const ch = createChannel("wolfSound");
const C5 = 523, D5 = 587, E5 = 659, G5 = 784, A5 = 880, C6 = 1047, D6 = 1175, E6 = 1319, G6 = 1568, C7 = 2093;

// нота: м'який трикутник і тихий октавний призвук, що дає «дзвінкість»
const note = (f, t = 0, dur = 0.1, vol = 0.13) => {
  ch.tone({ f0: f, dur, type: "triangle", vol, attack: 0.004, t });
  ch.tone({ f0: f * 2, dur: dur * 0.6, type: "sine", vol: vol * 0.35, attack: 0.002, t });
};
const tune = (notes, step, dur, vol) => notes.forEach((f, i) => f && note(f, i * step, dur, vol));

// яйце котиться: у кожного жолоба своя нота, ліві нижчі, праві вищі, тож бік чути на слух
const LANE = [E5, C5, A5, G5];
export const tick = (lane) => note(LANE[lane] || G5, 0, 0.055, 0.085);
export const move = () => ch.noise({ f0: 1500, dur: 0.014, q: 2, vol: 0.05 });
export const catchEgg = () => tune([C6, G6], 0.055, 0.09, 0.13);
export const fall = () => ch.tone({ f0: 1250, f1: 380, dur: 0.3, type: "triangle", vol: 0.12, attack: 0.005 });
export const crack = () => {
  ch.noise({ f0: 2400, dur: 0.05, q: 1.2, vol: 0.2 });
  ch.noise({ f0: 1300, dur: 0.07, q: 1.5, vol: 0.14, t: 0.045 });
  ch.tone({ f0: 210, f1: 110, dur: 0.16, type: "triangle", vol: 0.16, attack: 0.003, t: 0.02 });
};
export const run = () => ch.tone({ f0: 1700, f1: 2300, dur: 0.05, type: "sine", vol: 0.08, attack: 0.004 });
export const start = () => tune([C5, E5, G5, C6], 0.085, 0.12, 0.12);
// штрафи згоріли (200 і 500 очок): радісний перебіг угору, поки курчата блимають
export const bonus = () => { tune([G5, C6, E6, G6, 0, E6, G6], 0.11, 0.13, 0.13); note(C7, 0.8, 0.42, 0.12); };
// рахунок пішов на нове коло
export const lap = () => { tune([C6, D6, E6, G6, E6, G6], 0.1, 0.12, 0.13); note(C7, 0.62, 0.5, 0.13); };
// кінець гри: спокійний спуск і довга низька нота
export const over = () => { [A5, G5, E5, D5].forEach((f, i) => note(f, 0.32 + i * 0.2, 0.2, 0.14)); note(C5 / 2, 1.14, 0.75, 0.17); };
export const alarm = () => { note(E6, 0, 0.13, 0.1); note(C6, 0.15, 0.16, 0.1); };
export const pin = () => {
  ch.noise({ f0: 4200, dur: 0.02, q: 5, vol: 0.18 });
  ch.tone({ f0: 1900, f1: 900, dur: 0.03, type: "triangle", vol: 0.12 });
  ch.noise({ f0: 2600, dur: 0.02, q: 4, vol: 0.1, t: 0.09 });
};
export const press = () => ch.noise({ f0: 1800, dur: 0.018, q: 3, vol: 0.1 });
