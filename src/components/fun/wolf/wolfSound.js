// Звуки «Ну, погоди!» — як у п'єзозумера «Електроніки»: короткі прямокутні сигнали, у кожного жолоба свій тон.
import { createChannel } from "../../utils/arcadeAudio";

export const ch = createChannel("wolfSound");
const sq = (f, dur, vol = 0.07, t = 0, f1) => ch.tone({ f0: f, f1, dur, type: "square", vol, attack: 0.002, t });

const LANE = [1050, 880, 1175, 990];
export const tick = (lane) => sq(LANE[lane] || 990, 0.032, 0.04);
export const move = () => sq(620, 0.012, 0.02);
export const catchEgg = () => { sq(1865, 0.045, 0.065); sq(2349, 0.06, 0.06, 0.05); };
export const fall = () => [1397, 1175, 988].forEach((f, i) => sq(f, 0.05, 0.05, i * 0.11));
export const crack = () => [0, 1, 2, 3].forEach((i) => sq(i % 2 ? 262 : 330, 0.05, 0.08, i * 0.065));
export const run = () => sq(1568, 0.04, 0.045);
export const start = () => [1047, 1319, 1568].forEach((f, i) => sq(f, 0.07, 0.06, i * 0.08));
export const bonus = () => [784, 988, 1175, 1568, 1175, 1568].forEach((f, i) => sq(f, 0.07, 0.06, i * 0.07));
export const lap = () => [0, 1, 2].forEach((i) => sq(1760, 0.08, 0.07, i * 0.16));
// кінець гри — три довгі пронизливі сигнали
export const over = () => [0, 1, 2].forEach((i) => sq(2093, 0.42, 0.075, 0.35 + i * 0.6));
export const alarm = () => { sq(2093, 0.07, 0.06); sq(2093, 0.07, 0.06, 0.14); };
export const pin = () => {
  ch.noise({ f0: 4200, dur: 0.02, q: 5, vol: 0.18 });
  ch.tone({ f0: 1900, f1: 900, dur: 0.03, type: "triangle", vol: 0.12 });
  ch.noise({ f0: 2600, dur: 0.02, q: 4, vol: 0.1, t: 0.09 });
};
export const press = () => ch.noise({ f0: 1800, dur: 0.018, q: 3, vol: 0.1 });
