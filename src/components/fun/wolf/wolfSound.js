// Власні сигнали гри, синтезовані в браузері: сухі короткі «піки» кишенькової електроніки й м'якші мелодії.
import { createChannel } from "../../utils/arcadeAudio";

export const ch = createChannel("wolfSound");
// загальна гучність усіх сигналів гри
const LOUD = 2.1;
const tone = (o) => ch.tone({ ...o, vol: o.vol * LOUD });
const noise = (o) => ch.noise({ ...o, vol: o.vol * LOUD });
const C5 = 523, E5 = 659, G5 = 784, C6 = 1047, D6 = 1175, E6 = 1319, G6 = 1568, C7 = 2093;

// нота: м'який трикутник і тихий октавний призвук, що дає «дзвінкість»
const note = (f, t = 0, dur = 0.1, vol = 0.13) => {
  tone({ f0: f, dur, type: "triangle", vol, attack: 0.004, t });
  tone({ f0: f * 2, dur: dur * 0.6, type: "sine", vol: vol * 0.35, attack: 0.002, t });
};
const tune = (notes, step, dur, vol) => notes.forEach((f, i) => f && note(f, i * step, dur, vol));

// «пік»: сухий високий сигнал із тихою нижньою октавою, щоб не різав вухо
const pip = (f, t = 0, dur = 0.05, vol = 0.05, f1) => {
  tone({ f0: f, f1, dur, type: "square", vol, attack: 0.002, t });
  tone({ f0: f / 2, f1: f1 && f1 / 2, dur, type: "triangle", vol: vol * 0.8, attack: 0.002, t });
};

// яйце котиться: у кожного жолоба свій тон, ліві нижчі, праві вищі, тож бік чути на слух
const LANE = [2093, 1760, 2637, 2349];
export const tick = (lane) => pip(LANE[lane] || 2349, 0, 0.036, 0.042);
export const move = () => noise({ f0: 1500, dur: 0.014, q: 2, vol: 0.05 });
export const catchEgg = () => { pip(2349, 0, 0.04, 0.055); pip(3136, 0.06, 0.075, 0.055); };
export const fall = () => tone({ f0: 1250, f1: 380, dur: 0.3, type: "triangle", vol: 0.12, attack: 0.005 });
export const crack = () => {
  noise({ f0: 2600, dur: 0.045, q: 1.4, vol: 0.18 });
  [1976, 1661, 1319].forEach((f, i) => pip(f, 0.03 + i * 0.075, 0.06, 0.055));
};
export const run = () => tone({ f0: 1700, f1: 2300, dur: 0.05, type: "sine", vol: 0.08, attack: 0.004 });
export const start = () => tune([C5, E5, G5, C6], 0.085, 0.12, 0.12);
// штрафи згоріли (200 і 500 очок): радісний перебіг угору, поки курчата блимають
export const bonus = () => { tune([G5, C6, E6, G6, 0, E6, G6], 0.11, 0.13, 0.13); note(C7, 0.8, 0.42, 0.12); };
// рахунок пішов на нове коло
export const lap = () => { tune([C6, D6, E6, G6, E6, G6], 0.1, 0.12, 0.13); note(C7, 0.62, 0.5, 0.13); };
// кінець гри: чотири «піки» вниз, щоразу довші, і низька крапка
export const over = () => {
  [2637, 2349, 1976, 1568].forEach((f, i) => pip(f, 0.4 + i * 0.24, 0.1 + i * 0.03, 0.055));
  note(C5, 1.42, 0.5, 0.14);
};
export const alarm = () => { note(E6, 0, 0.13, 0.1); note(C6, 0.15, 0.16, 0.1); };
export const pin = () => {
  noise({ f0: 4200, dur: 0.02, q: 5, vol: 0.18 });
  tone({ f0: 1900, f1: 900, dur: 0.03, type: "triangle", vol: 0.12 });
  noise({ f0: 2600, dur: 0.02, q: 4, vol: 0.1, t: 0.09 });
};
export const press = () => noise({ f0: 1800, dur: 0.018, q: 3, vol: 0.1 });
