// Голоси автомата. Частоти, тривалості й рівні виміряно за записом справжньої машини,
// тому тут багато «дивних» чисел. Функції не знають про гру: контекст, вихід і шум дають ззовні,
// завдяки чому той самий звук можна відрендерити в OfflineAudioContext і звірити з оригіналом.

const filter = (ac, type, freq, q = 0.7, gain = 0) => {
  const f = ac.createBiquadFilter();
  f.type = type; f.frequency.value = freq; f.Q.value = q; f.gain.value = gain;
  return f;
};
const chain = (...nodes) => { nodes.reduce((a, b) => { a.connect(b); return b; }); return nodes[nodes.length - 1]; };
const noise = (ac, buf) => { const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; return s; };
// обвідна: [[час, рівень], …], між точками — експонента
const envelope = (ac, t0, pts) => {
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  pts.forEach(([t, v]) => g.gain.exponentialRampToValueAtTime(Math.max(0.0001, v), t0 + t));
  return g;
};

// пуск і хід торпеди — один звук: різке шипіння, що тримається 1,3 с і згасає, поки торпеда дійде до обрію
export const launch = (ac, out, buf, t0) => {
  const s = noise(ac, buf);
  const g = envelope(ac, t0, [[0.05, 0.5], [0.15, 0.62], [1.3, 0.56], [1.8, 0.36], [2.2, 0.21], [2.6, 0.11], [2.95, 0.0001]]);
  chain(s, filter(ac, "highpass", 640), filter(ac, "peaking", 700, 2.2, 3), filter(ac, "peaking", 1650, 1.4, 5), filter(ac, "peaking", 2450, 3, -3), filter(ac, "peaking", 4100, 0.9, 4), filter(ac, "lowpass", 6200), filter(ac, "lowpass", 7600), g, out);
  s.start(t0, Math.random()); s.stop(t0 + 3);
  return [s];
};

// вибух: глухий гул із м'яким початком, майже весь нижче 900 Гц
export const boom = (ac, out, buf, t0) => {
  const s = noise(ac, buf);
  const g = envelope(ac, t0, [[0.09, 0.35], [0.4, 1], [0.9, 0.85], [1.4, 0.55], [1.9, 0.33], [2.6, 0.15], [2.9, 0.0001]]);
  const low = ac.createGain(); low.gain.value = 0.82;
  const mid = ac.createGain(); mid.gain.value = 0.5;
  chain(s, filter(ac, "highpass", 160), filter(ac, "peaking", 330, 2, -4), filter(ac, "peaking", 520, 1.1, 3), filter(ac, "lowpass", 860, 1), filter(ac, "lowpass", 900), low, g);
  chain(s, filter(ac, "highpass", 900), filter(ac, "lowpass", 1750, 0.9), filter(ac, "lowpass", 1900), mid, g);
  const air = ac.createGain(); air.gain.value = 0.045;
  chain(s, filter(ac, "highpass", 1800), filter(ac, "highshelf", 5000, 0.7, -6), air, g);
  g.connect(out);
  s.start(t0, Math.random()); s.stop(t0 + 3);
  return [s];
};

// ревун на початку гри: два голоси, що трохи підповзають угору
export const horn = (ac, out, buf, t0) => {
  const dur = 0.56;
  const g = envelope(ac, t0, [[0.03, 0.8], [0.45, 1], [dur, 0.5], [dur + 0.12, 0.0001]]);
  const body = filter(ac, "peaking", 220, 1.6, 7);
  chain(body, filter(ac, "peaking", 495, 2.5, 8), filter(ac, "peaking", 790, 3, 13), filter(ac, "peaking", 1400, 1, 6), filter(ac, "peaking", 360, 3, -9), filter(ac, "peaking", 640, 3, -8), filter(ac, "highpass", 95), filter(ac, "lowpass", 2300), g, out);
  const nodes = [[97, 119, 0.17], [194, 233, 0.13]].map(([f0, f1, v]) => {
    const o = ac.createOscillator(), l = ac.createGain();
    o.type = "sawtooth"; l.gain.value = v;
    o.frequency.setValueAtTime(f0, t0); o.frequency.linearRampToValueAtTime(f1, t0 + dur);
    chain(o, l, body); o.start(t0); o.stop(t0 + dur + 0.15);
    return o;
  });
  const s = noise(ac, buf), l = ac.createGain();
  l.gain.value = 0.2; chain(s, l, body); s.start(t0); s.stop(t0 + dur + 0.15);
  return [...nodes, s];
};

// клацання реле, що перемикає лампи
export const relay = (ac, out, buf, t0) => {
  const s = noise(ac, buf);
  chain(s, filter(ac, "lowpass", 5000), filter(ac, "peaking", 450, 0.6, 9), envelope(ac, t0, [[0.004, 0.9], [0.03, 0.36], [0.14, 0.13], [0.22, 0.0001]]), out);
  s.start(t0, Math.random()); s.stop(t0 + 0.25);
  return [s];
};

// шурхіт механізму після монети
export const spinUp = (ac, out, buf, t0) => {
  const s = noise(ac, buf);
  chain(s, filter(ac, "highpass", 130), filter(ac, "lowpass", 7000), envelope(ac, t0, [[0.05, 0.07], [0.5, 0.1], [2.6, 0.08], [3.2, 0.0001]]), out);
  s.start(t0, Math.random()); s.stop(t0 + 3.3);
  return [s];
};

// постійний фон: шелест механізму й гул мотора ланцюга. Гул чутно виразно, коли кораблі йдуть
// в один бік, і ледь-ледь — коли в інший
const HUM = [[100, 0.5], [172, 0.35], [250, 0.45], [272, 1], [291, 0.42], [371, 0.9], [471, 0.5], [579, 0.5], [743, 0.62], [842, 0.4]];
export const motor = (ac, out, buf) => {
  const g = ac.createGain(), hum = ac.createGain();
  g.gain.value = 0.0001; hum.gain.value = 0.2;
  const s = noise(ac, buf), l = ac.createGain();
  l.gain.value = 0.12;
  chain(s, filter(ac, "highpass", 80), filter(ac, "highshelf", 1900, 0.7, -9), filter(ac, "lowpass", 6000), l, g);
  const nodes = [s, ...HUM.map(([f, v]) => {
    const o = ac.createOscillator(), a = ac.createGain();
    o.frequency.value = f; a.gain.value = v * 0.03;
    chain(o, a, hum); return o;
  })];
  chain(hum, g, out);
  nodes.forEach((n) => n.start());
  return {
    fade: (v) => g.gain.setTargetAtTime(Math.max(0.0001, v), ac.currentTime, 0.12),
    loud: (v) => hum.gain.setTargetAtTime(v, ac.currentTime, 0.15),
    stop: () => nodes.forEach((n) => { try { n.stop(ac.currentTime + 0.6); } catch { /* вже зупинено */ } }),
  };
};
