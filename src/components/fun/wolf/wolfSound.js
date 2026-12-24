// Звуки «Ну, погоди!» — як у п'єзозумера «Електроніки»: прості квадратні сигнали.
import { createChannel } from "../../utils/arcadeAudio";

export const ch = createChannel("wolfSound");
const sq = (f, dur, vol = 0.07, t = 0, f1) => ch.tone({ f0: f, f1, dur, type: "square", vol, attack: 0.002, t });

let flip = false;
export const tick = () => { flip = !flip; sq(flip ? 440 : 392, 0.045, 0.045); };
export const move = () => sq(760, 0.02, 0.035);
export const catchEgg = () => { sq(1318, 0.05, 0.07); sq(1760, 0.07, 0.06, 0.05); };
export const miss = () => { ch.tone({ f0: 300, f1: 90, dur: 0.38, type: "sawtooth", vol: 0.09, attack: 0.004 }); sq(140, 0.2, 0.05, 0.12); };
export const start = () => [523, 659, 784, 1046].forEach((f, i) => sq(f, 0.09, 0.07, i * 0.09));
export const bonus = () => [784, 988, 1175, 1568, 1175, 1568].forEach((f, i) => sq(f, 0.07, 0.06, i * 0.07));
export const over = () => [523, 494, 466, 440, 392, 349, 294].forEach((f, i) => sq(f, 0.16, 0.07, i * 0.15));
export const pin = () => {
  ch.noise({ f0: 4200, dur: 0.02, q: 5, vol: 0.18 });
  ch.tone({ f0: 1900, f1: 900, dur: 0.03, type: "triangle", vol: 0.12 });
  ch.noise({ f0: 2600, dur: 0.02, q: 4, vol: 0.1, t: 0.09 });
};
export const hour = () => [880, 880, 1175].forEach((f, i) => sq(f, 0.1, 0.06, i * 0.14));
