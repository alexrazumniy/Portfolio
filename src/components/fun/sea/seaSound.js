// Звуки «Морського бою»: голоси — у seaSynth.js, тут лише їх увімкнення й зупинка.
import { createChannel } from "../../utils/arcadeAudio";
import * as synth from "./seaSynth";

export const ch = createChannel("seaBattleSound");

let live = []; // довгі звуки, які треба обірвати, коли гра зникає з екрана
let bed = null;
let dirNow = 1;

const play = (voice, delay = 0) => {
  if (!ch.ready()) return;
  const now = ch.ac().currentTime;
  live = live.filter((n) => n.until > now);
  voice(ch.ac(), ch.out(), ch.buffer(), now + delay + 0.005).forEach((node) => live.push({ node, until: now + delay + 3.5 }));
};

export const ambient = (on) => {
  if (!on) { if (bed) { bed.fade(0); bed.stop(); bed = null; } return; }
  if (bed || !ch.ready()) return;
  bed = synth.motor(ch.ac(), ch.out(), ch.buffer());
  bed.loud(dirNow > 0 ? 1 : 0.2);
  bed.fade(1);
};
export const direction = (dir) => { dirNow = dir; if (bed) bed.loud(dir > 0 ? 1 : 0.2); };

export const launch = () => play(synth.launch);
export const relay = () => play(synth.relay);
export const boom = () => play(synth.boom);
// після монети механізм оживає, і тричі гуде ревун
export const begin = () => { relay(); play(synth.spinUp); [0.7, 2.3, 3.9].forEach((t) => play(synth.horn, t)); };

// монета дзенькає об щиток, котиться жолобом і падає в касу
export const coin = () => {
  [[0, 3100, 0.07], [0.09, 2700, 0.05], [0.3, 3400, 0.06], [0.38, 2900, 0.04], [0.55, 2300, 0.07]].forEach(([t, f, vol]) => {
    ch.tone({ f0: f, dur: 0.16, vol, attack: 0.001, t }); ch.tone({ f0: f * 1.52, dur: 0.1, vol: vol * 0.6, attack: 0.001, t });
  });
  ch.noise({ f0: 900, dur: 0.06, vol: 0.2, t: 0.56, attack: 0.001 });
};
export const empty = () => ch.tone({ f0: 180, f1: 120, dur: 0.1, type: "square", vol: 0.05 });
export const stopAll = () => {
  ambient(false);
  live.forEach(({ node }) => { try { node.stop(); } catch { /* вже зупинено */ } });
  live = [];
};
