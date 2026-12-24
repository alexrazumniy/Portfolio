// Спільний синтезатор звуків для ігрової кімнати (Web Audio, без файлів).
// Кожна гра має власний перемикач звуку (ключ у localStorage) і власний головний регулятор гучності.
import { isSoundOn as siteSound } from "./sound";

// яка гра зараз володіє клавіатурою (остання запущена)
export const arcade = { owner: null };

let ac = null;
let comp = null;
let noiseBuf = null;

export const getAudio = () => {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ac) {
    ac = new AC();
    comp = ac.createDynamicsCompressor();
    comp.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state === "suspended") ac.resume().catch(() => {});
  return ac;
};

// Створює «канал» гри: головний регулятор + стан «звук увімкнено» з пам'яттю
export const createChannel = (key) => {
  let on;
  let master = null;
  const readOn = () => {
    if (on === undefined) {
      try {
        const v = localStorage.getItem(key);
        on = v === null ? siteSound() : v === "1";
      } catch { on = true; }
    }
    return on;
  };
  const ctx = () => {
    const a = getAudio();
    if (!a) return null;
    if (!master) {
      master = a.createGain();
      master.gain.value = readOn() ? 1 : 0;
      master.connect(comp);
    }
    return a;
  };
  const ready = () => readOn() && ctx() && ac.state === "running";
  const out = () => master;

  // тон з обвідною
  const tone = ({ f0, f1, t = 0, dur = 0.2, type = "sine", vol = 0.2, attack = 0.005, dest }) => {
    if (!ready()) return;
    const at = ac.currentTime + t + 0.002;
    const o = ac.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, at);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, at + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g).connect(dest || master);
    o.start(at);
    o.stop(at + dur + 0.03);
  };
  // шум через фільтр
  const noise = ({ f0 = 1000, f1, t = 0, dur = 0.2, type = "bandpass", q = 1, vol = 0.2, attack = 0.005 }) => {
    if (!ready()) return;
    const at = ac.currentTime + t + 0.002;
    const s = ac.createBufferSource();
    s.buffer = noiseBuf;
    const f = ac.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, at);
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, at + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    s.connect(f).connect(g).connect(master);
    s.start(at, Math.random());
    s.stop(at + dur + 0.03);
  };

  const listeners = new Set();
  return {
    isOn: readOn,
    setOn: (v) => {
      on = v;
      try { localStorage.setItem(key, v ? "1" : "0"); } catch { /* ignore */ }
      if (master) master.gain.setTargetAtTime(v ? 1 : 0, ac.currentTime, 0.02);
      listeners.forEach((fn) => fn(v));
    },
    onChange: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    unlock: () => ctx(),
    ready,
    out,
    tone,
    noise,
    now: () => (ac ? ac.currentTime : 0),
    ac: () => ac,
    buffer: () => noiseBuf,
  };
};
