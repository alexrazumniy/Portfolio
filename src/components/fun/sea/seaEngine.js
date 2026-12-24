// «Морський бій»: рушій гри на canvas. Логічні координати: H = 450, W = 800 (або 560 на вузьких екранах).
import * as snd from "./seaSound";

const H = 450;
const HORIZON = 168;
const ORIGIN_DY = 10; // торпеда стартує з низу екрана по центру
const TORP_SPEED = 330;
const GAME_TIME = 60;
const START_AMMO = 12;
const MAX_FLYING = 3;
const COOLDOWN = 0.45;
const BEST_KEY = "seaBattleBest";

const LANES = [
  { y: 208, s: 0.5, v: 20, mult: 2, dir: 1 },
  { y: 252, s: 0.74, v: 31, mult: 1.5, dir: -1 },
  { y: 306, s: 1, v: 44, mult: 1, dir: 1 },
];
const TYPES = [
  { id: "boat", w: 66, h: 30, pts: 50, k: 0.3 },
  { id: "cargo", w: 130, h: 48, pts: 30, k: 0.4 },
  { id: "tanker", w: 170, h: 46, pts: 20, k: 0.3 },
];

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (c1, c2, t) => `rgb(${Math.round(lerp(c1[0], c2[0], t))},${Math.round(lerp(c1[1], c2[1], t))},${Math.round(lerp(c1[2], c2[2], t))})`;

const DAY = {
  skyTop: "#9fd6c2", skyBot: "#f5f0c0", sun: "#fffbe0",
  seaTop: [120, 190, 172], seaBot: [24, 98, 98],
  foam: "rgba(255,255,235,0.55)", cloud: "rgba(255,255,255,0.62)",
  reticle: "#c4281c", reticleGlow: "rgba(255,120,80,0.7)",
};
const NIGHT = {
  skyTop: "#050f18", skyBot: "#1c3d45", sun: "#e8f1ff",
  seaTop: [24, 66, 74], seaBot: [3, 18, 24],
  foam: "rgba(190,230,255,0.28)", cloud: "rgba(110,150,170,0.22)",
  reticle: "#ff7a5c", reticleGlow: "rgba(255,90,60,0.9)",
};

const pick = () => {
  let r = Math.random();
  for (const t of TYPES) { if ((r -= t.k) <= 0) return t; }
  return TYPES[1];
};

// ---------- кораблі ----------
const SHIP_COLORS = {
  boat: { hull: ["#68757c", "#26343a"], sup: ["#e9efe9", "#4c5d63"], stripe: ["#c4412f", "#7a2c24"] },
  cargo: { hull: ["#27586e", "#0f2a35"], sup: ["#f2efe2", "#566a70"], stripe: ["#d9892b", "#80511a"] },
  tanker: { hull: ["#7b3a2e", "#33170f"], sup: ["#e8e4d4", "#52585a"], stripe: ["#1c1f22", "#0a0c0d"] },
};
const BOX = [["#c9503b", "#6b261b"], ["#3f78b6", "#1d3a5c"], ["#e0a52e", "#7a5a14"], ["#4c9a6a", "#1f4a33"]];

const drawShipShape = (c, type, night, t) => {
  const k = SHIP_COLORS[type.id];
  const i = night ? 1 : 0;
  const win = night ? "#ffe08a" : "#2e4a52";
  const poly = (pts, fill) => { c.beginPath(); pts.forEach(([x, y], n) => (n ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = fill; c.fill(); };
  const rect = (x, y, w, h, fill) => { c.fillStyle = fill; c.fillRect(x, y, w, h); };
  if (type.id === "boat") {
    poly([[-33, 0], [-33, -10], [22, -10], [34, -15], [26, 0]], k.hull[i]);
    rect(-33, -5, 58, 2.2, k.stripe[i]);
    rect(-16, -21, 26, 11, k.sup[i]);
    rect(-8, -28, 13, 7, k.sup[i]);
    for (let n = 0; n < 4; n++) rect(-13 + n * 6, -18, 3.4, 3, win);
    rect(-6, -26, 9, 2.6, win);
    rect(14, -14, 11, 3, night ? "#16222a" : "#3d4a50");
    c.strokeStyle = night ? "#111" : "#333"; c.lineWidth = 1; c.beginPath(); c.moveTo(-1, -28); c.lineTo(-1, -37); c.stroke();
    if (night) { c.fillStyle = "#ff3a2a"; c.fillRect(-2, -38, 2, 2); }
  } else if (type.id === "cargo") {
    poly([[-65, 0], [-65, -13], [52, -13], [65, -18], [55, 0]], k.hull[i]);
    rect(-65, -5, 118, 2.4, k.stripe[i]);
    rect(-60, -35, 28, 22, k.sup[i]);
    rect(-55, -45, 19, 10, k.sup[i]);
    for (let r = 0; r < 3; r++) for (let n = 0; n < 4; n++) rect(-57 + n * 6.2, -32 + r * 6, 3.6, 3, win);
    rect(-52, -43, 13, 3, win);
    rect(-47, -54, 7, 9, night ? "#4d1a14" : "#c4412f"); rect(-47, -54, 7, 2.6, "#1c1c1c");
    for (let n = 0; n < 6; n++) { const b = BOX[(n * 3 + 1) % 4]; rect(-24 + n * 12.5, -23, 11.5, 10, b[i]); if (n % 2) rect(-24 + n * 12.5, -33, 11.5, 10, BOX[(n + 2) % 4][i]); }
    c.strokeStyle = night ? "#10181c" : "#555"; c.lineWidth = 1.6;
    [-28, 36].forEach((x) => { c.beginPath(); c.moveTo(x, -13); c.lineTo(x, -45); c.lineTo(x + 14, -41); c.stroke(); });
  } else {
    poly([[-85, 0], [-85, -12], [70, -12], [85, -17], [74, 0]], k.hull[i]);
    rect(-85, -4, 154, 2.4, night ? "#5c2a20" : "#c8482f");
    rect(-78, -31, 24, 19, k.sup[i]);
    rect(-74, -41, 16, 10, k.sup[i]);
    for (let r = 0; r < 3; r++) for (let n = 0; n < 3; n++) rect(-75 + n * 6.6, -28 + r * 6, 3.8, 3, win);
    rect(-72, -39, 12, 3, win);
    rect(-70, -52, 7, 11, night ? "#1a1a1a" : "#2a2a2a"); rect(-70, -52, 7, 3, night ? "#6a2820" : "#d94a32");
    c.strokeStyle = night ? "#0f1519" : "#444"; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(-48, -14); c.lineTo(60, -14); c.stroke();
    for (let n = 0; n < 9; n++) { c.beginPath(); c.moveTo(-46 + n * 12, -12); c.lineTo(-46 + n * 12, -15.5); c.stroke(); }
    for (let n = 0; n < 3; n++) { c.fillStyle = night ? "#1d2a30" : "#8c9aa0"; c.beginPath(); c.ellipse(-24 + n * 30, -14, 9, 4.6, 0, Math.PI, 0); c.fill(); }
    c.beginPath(); c.moveTo(60, -12); c.lineTo(60, -34); c.stroke();
    if (night) { c.fillStyle = "#ffd36a"; c.fillRect(59, -35, 3, 3); }
  }
  void t;
};

// ---------- рушій ----------
export const createGame = (canvas, cb) => {
  const ctx = canvas.getContext("2d");
  let W = 800;
  let k = 1; // піксельів на логічну одиницю
  let t = 0;
  let state = "idle"; // idle | play | over
  let score = 0, time = GAME_TIME, ammo = START_AMMO, kills = 0, shots = 0;
  let best = 0;
  try { best = Number(localStorage.getItem(BEST_KEY) || 0); } catch { /* ignore */ }
  const sight = { x: 400, y: 250 };
  let touchAim = false;
  let cool = 0, shake = 0, flash = 0, flashX = 0, flashY = 0;
  let lastTick = 99;
  let ships = [], torps = [], parts = [], texts = [], rings = [];
  const spawnT = [0, 0, 0];
  let visible = true, raf = 0, last = 0, dead = false;
  let lastSweep = 0;
  let endTimer = -1;
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const stars = Array.from({ length: 70 }, (_, n) => ({ x: ((n * 97.3) % 1) * 1, y: (Math.sin(n * 12.9898) * 43758.5453) % 1, r: 0.4 + ((n * 7) % 5) / 5, p: n }));
  stars.forEach((s) => { s.x = Math.abs(((Math.sin(s.p * 78.233) * 43758.5453) % 1)); s.y = Math.abs(s.y); });

  const emit = () => cb.onHud && cb.onHud({ state, score, time: Math.max(0, Math.ceil(time)), ammo, best, kills, shots });

  const laneShips = (li) => ships.filter((s) => s.lane === li);
  const shipW = (s) => s.type.w * LANES[s.lane].s;
  const spawn = (li, initialX) => {
    const L = LANES[li];
    const type = pick();
    const w = type.w * L.s;
    const x = initialX !== undefined ? initialX : L.dir > 0 ? -w / 2 - 6 : W + w / 2 + 6;
    // не накладати на сусідів у смузі
    for (const o of laneShips(li)) { if (Math.abs(o.x - x) < (shipW(o) + w) / 2 + 36) return false; }
    ships.push({ lane: li, type, x, v: L.v * (0.9 + Math.random() * 0.25), sink: 0, ph: Math.random() * 6, id: Math.random() });
    return true;
  };
  const populate = () => {
    ships = [];
    for (let li = 0; li < 3; li++) {
      for (let n = 0; n < 6; n++) { if (laneShips(li).length >= 2) break; spawn(li, Math.random() * W); }
      spawnT[li] = 1 + Math.random() * 2;
    }
  };

  // ---------- ефекти ----------
  const addP = (p) => parts.push({ g: 0, drag: 0, grow: 0, ...p, max: p.life });
  const explosion = (x, y, big = 1) => {
    flash = 0.28; flashX = x; flashY = y;
    shake = Math.max(shake, reduce ? 0 : 9 * big);
    rings.push({ x, y: y + 8, r: 4, life: 0.8, max: 0.8 });
    for (let n = 0; n < 34 * big; n++) {
      const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 170;
      addP({ kind: "fire", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: 0.5 + Math.random() * 0.5, size: 8 + Math.random() * 14, drag: 2.2, grow: -6 });
    }
    for (let n = 0; n < 18; n++) {
      const a = Math.random() * Math.PI * 2, sp = 20 + Math.random() * 70;
      addP({ kind: "smoke", x, y, vx: Math.cos(a) * sp, vy: -30 - Math.random() * 60, life: 1.4 + Math.random() * 1.2, size: 10 + Math.random() * 12, drag: 1.1, grow: 14 });
    }
    for (let n = 0; n < 26; n++) {
      const a = -Math.PI * Math.random(), sp = 120 + Math.random() * 260;
      addP({ kind: "spark", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.4 + Math.random() * 0.5, size: 2, g: 420 });
    }
    for (let n = 0; n < 12; n++) {
      const a = -Math.PI * (0.15 + Math.random() * 0.7), sp = 120 + Math.random() * 200;
      addP({ kind: "debris", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1 + Math.random() * 0.8, size: 2 + Math.random() * 4, g: 520, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14 });
    }
    waterColumn(x, y + 10, 1.4);
  };
  const waterColumn = (x, y, sz = 1) => {
    for (let n = 0; n < 22 * sz; n++) {
      addP({ kind: "water", x: x + (Math.random() - 0.5) * 10, y, vx: (Math.random() - 0.5) * 70 * sz, vy: -(120 + Math.random() * 190) * sz, life: 0.7 + Math.random() * 0.6, size: 2 + Math.random() * 3.2, g: 460 });
    }
  };
  const bubbles = (x, y, n = 6) => {
    for (let i = 0; i < n; i++) addP({ kind: "bubble", x: x + (Math.random() - 0.5) * 8, y, vx: (Math.random() - 0.5) * 14, vy: -10 - Math.random() * 24, life: 0.6 + Math.random() * 0.8, size: 1 + Math.random() * 2.2 });
  };
  const floatText = (x, y, txt, color = "#ffe27a") => texts.push({ x, y, txt, life: 1.4, max: 1.4, color });

  // ---------- керування ----------
  const setSight = (x, y) => {
    sight.x = clamp(x, 0, W);
    sight.y = clamp(y, HORIZON + 14, H - 52);
  };
  const toLogical = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H, kk: r.height / H };
  };

  const startGame = () => {
    score = 0; time = GAME_TIME; ammo = START_AMMO; kills = 0; shots = 0; cool = 0; endTimer = -1; lastTick = 99;
    torps = []; parts = []; texts = []; rings = [];
    state = "play";
    canvas.style.touchAction = "none";
    populate();
    snd.start();
    snd.ambient(true);
    emit();
  };

  const fire = () => {
    if (state !== "play" || endTimer >= 0) return false;
    if (cool > 0 || torps.length >= MAX_FLYING) return false;
    if (ammo <= 0) { snd.empty(); return false; }
    ammo--; shots++; cool = COOLDOWN;
    const ox = W / 2, oy = H - ORIGIN_DY;
    const dx = sight.x - ox, dy = sight.y - oy;
    torps.push({ x: ox, y: oy, ox, oy, dx, dy, dist: Math.hypot(dx, dy), run: 0, tx: sight.x, ty: sight.y });
    bubbles(ox, oy - 4, 10);
    snd.launch();
    snd.run(true);
    emit();
    return true;
  };

  const finish = () => {
    state = "over";
    canvas.style.touchAction = "pan-y";
    snd.stopAll();
    const rec = score > best;
    if (rec) { best = score; try { localStorage.setItem(BEST_KEY, String(best)); } catch { /* ignore */ } }
    emit();
    cb.onOver && cb.onOver({ score, best, record: rec && score > 0, kills, shots });
    if (rec && score > 0) snd.record(); else snd.over();
  };

  // ---------- оновлення ----------
  const hitTest = (px, py) => {
    for (const s of ships) {
      if (s.sink) continue;
      const L = LANES[s.lane];
      const w = shipW(s) / 2 + 3, h = s.type.h * L.s + 3;
      const wl = L.y;
      if (px >= s.x - w && px <= s.x + w && py >= wl - h && py <= wl + 6 * L.s) return s;
    }
    return null;
  };

  const sinkShip = (s, px, py) => {
    s.sink = 0.001;
    const L = LANES[s.lane];
    const pts = Math.round((s.type.pts * L.mult) / 5) * 5;
    score += pts; kills++;
    ammo = Math.min(START_AMMO + 3, ammo + 1);
    time = Math.min(99, time + 2);
    explosion(px, clamp(py, L.y - s.type.h * L.s, L.y), 0.8 + 0.5 * L.s);
    floatText(s.x, L.y - s.type.h * L.s - 12, `+${pts}`);
    snd.explode(0.6 + 0.4 * L.s);
    setTimeout(() => snd.bonus(), 380);
    emit();
  };

  const update = (dt) => {
    t += dt;
    cool = Math.max(0, cool - dt);
    shake = Math.max(0, shake - dt * 22);
    flash = Math.max(0, flash - dt);

    // кораблі
    for (let li = 0; li < 3; li++) {
      const L = LANES[li];
      spawnT[li] -= dt;
      if (spawnT[li] <= 0) { if (laneShips(li).length < 3 && spawn(li)) spawnT[li] = 1.6 + Math.random() * 3.2; else spawnT[li] = 0.5; }
      const arr = laneShips(li).filter((s) => !s.sink).sort((a, b) => (a.x - b.x) * L.dir * -1);
      // arr[0] — найпередніший за напрямком руху
      arr.forEach((s, n) => {
        let v = s.v;
        const lead = arr[n - 1];
        if (lead) {
          const gap = (lead.x - s.x) * L.dir - (shipW(lead) + shipW(s)) / 2;
          if (gap < 40) v = Math.min(v, lead.v * (gap < 14 ? 0.8 : 1));
        }
        s.x += L.dir * v * dt;
      });
    }
    ships.forEach((s) => {
      if (s.sink) { s.sink += dt; s.x += LANES[s.lane].dir * s.v * 0.25 * dt; if (Math.random() < dt * 14) bubbles(s.x + (Math.random() - 0.5) * shipW(s) * 0.6, LANES[s.lane].y, 1); }
    });
    ships = ships.filter((s) => s.sink < 2.4 && s.x > -150 && s.x < W + 150);

    // торпеди
    for (const tp of torps) {
      let step = TORP_SPEED * dt;
      while (step > 0 && !tp.done) {
        const sub = Math.min(step, 3);
        step -= sub;
        tp.run = Math.min(tp.dist, tp.run + sub);
        const f = tp.dist ? tp.run / tp.dist : 1;
        tp.x = tp.ox + tp.dx * f; tp.y = tp.oy + tp.dy * f;
        const s = hitTest(tp.x, tp.y);
        if (s) { tp.done = true; sinkShip(s, tp.x, tp.y); break; }
        if (tp.run >= tp.dist) { tp.done = true; waterColumn(tp.x, tp.y, 0.7); bubbles(tp.x, tp.y, 8); snd.splash(); floatText(tp.x, tp.y - 14, "~", "rgba(255,255,255,0.8)"); break; }
      }
      if (!tp.done && Math.random() < dt * 60) bubbles(tp.x, tp.y + 3, 1);
    }
    torps = torps.filter((p) => !p.done);
    if (!torps.length) snd.run(false);

    // частинки
    parts.forEach((p) => {
      p.life -= dt;
      p.vy += p.g * dt;
      const d = Math.max(0, 1 - p.drag * dt);
      p.vx *= d; if (p.kind !== "water") p.vy *= d;
      p.x += p.vx * dt; p.y += p.vy * dt; p.size += p.grow * dt;
      if (p.rot !== undefined) p.rot += p.vr * dt;
    });
    parts = parts.filter((p) => p.life > 0 && p.size > 0);
    rings.forEach((r) => { r.life -= dt; r.r += dt * 130; });
    rings = rings.filter((r) => r.life > 0);
    texts.forEach((x) => { x.life -= dt; x.y -= dt * 22; });
    texts = texts.filter((x) => x.life > 0);

    // правила гри
    if (state === "play") {
      time -= dt;
      const ci = Math.ceil(time);
      if (ci <= 10 && ci > 0 && ci < lastTick) { lastTick = ci; snd.tick(); emit(); } else if (ci < lastTick) { lastTick = ci; emit(); }
      if (endTimer < 0 && (time <= 0 || (ammo <= 0 && !torps.length))) endTimer = 0.9;
      if (endTimer >= 0 && !torps.length) { endTimer -= dt; if (endTimer <= 0) { time = Math.max(0, time); finish(); } }
      // сонар
      const sweep = (t % 5) / 5;
      if (sweep < lastSweep) snd.ping();
      lastSweep = sweep;
    }
  };

  // ---------- малювання ----------
  const bobY = (s) => Math.sin(t * 1.4 + s.ph) * 1.3 * LANES[s.lane].s;

  const drawSky = (c, P, night) => {
    const g = c.createLinearGradient(0, 0, 0, HORIZON);
    g.addColorStop(0, P.skyTop); g.addColorStop(1, P.skyBot);
    c.fillStyle = g; c.fillRect(0, 0, W, HORIZON + 1);
    if (night) {
      stars.forEach((s) => { c.globalAlpha = 0.45 + 0.4 * Math.sin(t * 1.5 + s.p); c.fillStyle = "#fff"; c.fillRect(s.x * W, s.y * (HORIZON - 20), s.r, s.r); });
      c.globalAlpha = 1;
    }
    // сонце / місяць
    const sx = W * 0.72, sy = night ? 50 : 70;
    const rg = c.createRadialGradient(sx, sy, 2, sx, sy, night ? 70 : 120);
    rg.addColorStop(0, night ? "rgba(210,230,255,0.5)" : "rgba(255,250,200,0.9)"); rg.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = rg; c.fillRect(sx - 130, sy - 130, 260, 260);
    c.fillStyle = P.sun; c.beginPath(); c.arc(sx, sy, night ? 18 : 26, 0, 7); c.fill();
    if (night) { c.fillStyle = "#1c3d45"; c.beginPath(); c.arc(sx + 7, sy - 3, 16, 0, 7); c.fill(); }
    // хмари
    c.fillStyle = P.cloud;
    [[0.1, 38, 22, 11], [0.45, 70, 30, 14], [0.8, 28, 20, 9], [0.28, 110, 24, 10]].forEach(([b, y, rx, ry], n) => {
      const x = ((b * (W + 260) + t * (3 + n * 1.3)) % (W + 260)) - 130;
      [[0, 0, 1], [-rx * 0.7, ry * 0.35, 0.7], [rx * 0.8, ry * 0.3, 0.75]].forEach(([dx, dy, m]) => { c.beginPath(); c.ellipse(x + dx, y + dy, rx * m, ry * m, 0, 0, 7); c.fill(); });
    });
    // далекий берег
    c.fillStyle = night ? "#0d252b" : "#8fbfa6";
    c.beginPath(); c.moveTo(0, HORIZON);
    for (let x = 0; x <= W; x += 20) c.lineTo(x, HORIZON - 6 - 5 * Math.sin(x * 0.021) - 4 * Math.sin(x * 0.07 + 1));
    c.lineTo(W, HORIZON); c.fill();
  };

  const drawSea = (c, P, night) => {
    const g = c.createLinearGradient(0, HORIZON, 0, H);
    g.addColorStop(0, mix(P.seaTop, P.seaBot, 0)); g.addColorStop(1, mix(P.seaTop, P.seaBot, 1));
    c.fillStyle = g; c.fillRect(0, HORIZON, W, H - HORIZON);
    c.strokeStyle = night ? "rgba(180,220,240,0.35)" : "rgba(255,255,255,0.6)"; c.lineWidth = 1;
    c.beginPath(); c.moveTo(0, HORIZON + 0.5); c.lineTo(W, HORIZON + 0.5); c.stroke();
    // відблиск сонця/місяця
    const rg = c.createLinearGradient(0, HORIZON, 0, H);
    rg.addColorStop(0, night ? "rgba(200,225,255,0.22)" : "rgba(255,250,210,0.4)"); rg.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = rg; c.beginPath(); c.moveTo(W * 0.72 - 14, HORIZON); c.lineTo(W * 0.72 + 14, HORIZON); c.lineTo(W * 0.72 + 90, H); c.lineTo(W * 0.72 - 90, H); c.fill();
    // хвилі
    c.strokeStyle = P.foam;
    for (let r = 0; r < 12; r++) {
      const f = r / 11;
      const y0 = HORIZON + 6 + Math.pow(f, 1.7) * (H - HORIZON - 12);
      const amp = 0.6 + f * 3.2, len = 30 + f * 70, sp = (0.6 + f * 1.6) * (r % 2 ? 1 : -1);
      c.lineWidth = 0.6 + f * 1.2;
      c.globalAlpha = 0.35 + f * 0.45;
      c.beginPath();
      for (let x = -10; x <= W + 10; x += 12) {
        const y = y0 + Math.sin((x + t * sp * 30) / len * 6.28 + r) * amp;
        x === -10 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.stroke();
    }
    c.globalAlpha = 1;
  };

  const drawShip = (c, s, P, night) => {
    const L = LANES[s.lane];
    const wl = L.y + bobY(s);
    const sz = L.s;
    // тінь у воді
    c.fillStyle = "rgba(0,20,25,0.2)";
    c.beginPath(); c.ellipse(s.x, wl + 3 * sz, shipW(s) / 2 + 4, 4 * sz, 0, 0, 7); c.fill();
    c.save();
    // обрізаємо по лінії води, щоб потоплений корабель занурювався
    c.beginPath(); c.rect(s.x - 200, wl - 200, 400, 200 + 2 * sz); c.clip();
    const sk = s.sink ? Math.min(1, s.sink / 2.2) : 0;
    c.translate(s.x, wl + sk * s.type.h * sz * 1.5);
    c.rotate((sk * 0.5 + (s.sink ? Math.sin(s.sink * 7) * 0.02 : Math.sin(t * 1.1 + s.ph) * 0.012)) * L.dir);
    c.scale(L.dir * sz, sz);
    drawShipShape(c, s.type, night, t);
    c.restore();
    // піна і хвиля поверх нижньої частини корпусу
    const w = shipW(s) / 2 + 6;
    const col = mix(P.seaTop, P.seaBot, clamp((L.y - HORIZON) / (H - HORIZON), 0, 1));
    c.fillStyle = col; c.globalAlpha = 0.92;
    c.beginPath(); c.moveTo(s.x - w, wl + 2 * sz);
    for (let x = -w; x <= w; x += 6) c.lineTo(s.x + x, wl - 1.6 * sz + Math.sin((s.x + x) * 0.18 + t * 3) * 1.4 * sz);
    c.lineTo(s.x + w, wl + 5 * sz); c.lineTo(s.x - w, wl + 5 * sz); c.fill();
    c.globalAlpha = 1;
    c.strokeStyle = P.foam; c.lineWidth = 1.2 * sz;
    c.beginPath();
    for (let x = -w; x <= w; x += 6) { const yy = wl - 1.6 * sz + Math.sin((s.x + x) * 0.18 + t * 3) * 1.4 * sz; x === -w ? c.moveTo(s.x + x, yy) : c.lineTo(s.x + x, yy); }
    c.stroke();
    // кільватер за кормою
    if (!s.sink) {
      const tail = s.x - L.dir * (shipW(s) / 2);
      const gg = c.createLinearGradient(tail, 0, tail - L.dir * 70 * sz, 0);
      gg.addColorStop(0, "rgba(255,255,255,0.45)"); gg.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = gg; c.fillRect(Math.min(tail, tail - L.dir * 70 * sz), wl + 1, 70 * sz, 2.6 * sz);
    }
  };

  const drawTorp = (c, tp) => {
    const sc = lerp(1, 0.45, clamp((tp.oy - tp.y) / (tp.oy - HORIZON), 0, 1));
    const a = Math.atan2(tp.dy, tp.dx);
    // слід
    c.strokeStyle = "rgba(255,255,255,0.55)"; c.lineWidth = 2 * sc; c.lineCap = "round";
    c.beginPath(); c.moveTo(tp.ox, tp.oy); c.lineTo(tp.x, tp.y); c.stroke();
    c.save(); c.translate(tp.x, tp.y); c.rotate(a); c.scale(sc, sc);
    c.fillStyle = "#2c3a40"; c.beginPath(); c.ellipse(0, 0, 14, 3.6, 0, 0, 7); c.fill();
    c.fillStyle = "#d94a32"; c.beginPath(); c.ellipse(10, 0, 4, 3, 0, 0, 7); c.fill();
    c.fillStyle = "#9fb3ba"; c.fillRect(-14, -1, 8, 2);
    c.strokeStyle = "#1d282d"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-14, -4); c.lineTo(-18, -6); c.moveTo(-14, 4); c.lineTo(-18, 6); c.stroke();
    c.restore();
  };

  const drawParts = (c, night) => {
    parts.forEach((p) => {
      const f = p.life / p.max;
      if (p.kind === "fire") {
        c.globalCompositeOperation = "lighter";
        const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        g.addColorStop(0, `rgba(255,${Math.round(150 + 90 * f)},60,${0.9 * f})`); g.addColorStop(1, "rgba(255,60,0,0)");
        c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, p.size, 0, 7); c.fill();
        c.globalCompositeOperation = "source-over";
      } else if (p.kind === "smoke") {
        c.fillStyle = night ? `rgba(70,80,86,${0.5 * f})` : `rgba(60,64,66,${0.5 * f})`;
        c.beginPath(); c.arc(p.x, p.y, p.size, 0, 7); c.fill();
      } else if (p.kind === "spark") {
        c.strokeStyle = `rgba(255,${Math.round(190 * f + 40)},80,${f})`; c.lineWidth = 1.6;
        c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04); c.stroke();
      } else if (p.kind === "debris") {
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = night ? "#10181c" : "#2d3439"; c.fillRect(-p.size, -p.size / 2, p.size * 2, p.size); c.restore();
      } else if (p.kind === "water") {
        c.fillStyle = `rgba(235,250,255,${0.85 * Math.min(1, f * 1.6)})`; c.beginPath(); c.arc(p.x, p.y, p.size, 0, 7); c.fill();
      } else if (p.kind === "bubble") {
        c.strokeStyle = `rgba(255,255,255,${0.7 * f})`; c.lineWidth = 0.8; c.beginPath(); c.arc(p.x, p.y, p.size, 0, 7); c.stroke();
      }
    });
    rings.forEach((r) => {
      c.strokeStyle = `rgba(255,255,255,${0.7 * (r.life / r.max)})`; c.lineWidth = 2;
      c.beginPath(); c.ellipse(r.x, r.y, r.r, r.r * 0.28, 0, 0, 7); c.stroke();
    });
  };

  const drawRadar = (c) => {
    const cx = 52, cy = H - 10, R = 44;
    c.save();
    c.fillStyle = "rgba(2,22,10,0.72)";
    c.beginPath(); c.arc(cx, cy, R, Math.PI, 0); c.closePath(); c.fill();
    c.strokeStyle = "rgba(120,255,160,0.5)"; c.lineWidth = 1;
    [1, 0.66, 0.33].forEach((m) => { c.beginPath(); c.arc(cx, cy, R * m, Math.PI, 0); c.stroke(); });
    c.beginPath(); c.arc(cx, cy, R, Math.PI, 0); c.closePath(); c.stroke();
    const p = (t % 5) / 5;
    const a = Math.PI + p * Math.PI;
    const g = c.createLinearGradient(cx, cy, cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    g.addColorStop(0, "rgba(120,255,160,0)"); g.addColorStop(1, "rgba(150,255,180,0.9)");
    c.strokeStyle = g; c.lineWidth = 1.6; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); c.stroke();
    ships.forEach((s) => {
      if (s.sink) return;
      const ux = clamp(s.x / W, 0, 1);
      const d = (p - ux + 1) % 1;
      const al = 1 - d;
      const ang = Math.PI + ux * Math.PI;
      const rad = R * (0.9 - s.lane * 0.3);
      c.fillStyle = `rgba(170,255,190,${al})`;
      c.beginPath(); c.arc(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, 2.2, 0, 7); c.fill();
    });
    c.restore();
  };

  const drawReticle = (c, P) => {
    if (state !== "play" && !(state === "idle" && !touchAim)) { /* у стані «кінець» приціл теж видно, але блідо */ }
    const { x, y } = sight;
    c.save();
    // траєкторія торпеди
    if (state === "play") {
      c.setLineDash([5, 7]); c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 1;
      c.beginPath(); c.moveTo(W / 2, H - ORIGIN_DY); c.lineTo(x, y); c.stroke(); c.setLineDash([]);
    }
    c.strokeStyle = P.reticle; c.shadowColor = P.reticleGlow; c.shadowBlur = 7; c.lineWidth = 1.7;
    const r = 16 + (cool > 0 ? 4 * (cool / COOLDOWN) : 0);
    c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
    c.beginPath();
    c.moveTo(x - 44, y); c.lineTo(x - 6, y); c.moveTo(x + 6, y); c.lineTo(x + 44, y);
    c.moveTo(x, y - 44); c.lineTo(x, y - 6); c.moveTo(x, y + 6); c.lineTo(x, y + 44);
    c.stroke();
    c.lineWidth = 1;
    for (let n = 1; n <= 3; n++) { c.beginPath(); c.moveTo(x - 6 - n * 10, y - 3); c.lineTo(x - 6 - n * 10, y + 3); c.moveTo(x + 6 + n * 10, y - 3); c.lineTo(x + 6 + n * 10, y + 3); c.stroke(); }
    c.fillStyle = P.reticle; c.beginPath(); c.arc(x, y, 1.6, 0, 7); c.fill();
    if (cool > 0) { c.strokeStyle = "rgba(255,255,255,0.7)"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r + 5, -Math.PI / 2, -Math.PI / 2 + (1 - cool / COOLDOWN) * Math.PI * 2); c.stroke(); }
    c.restore();
  };

  const render = () => {
    const c = ctx;
    const night = document.body.classList.contains("dark");
    const P = night ? NIGHT : DAY;
    c.setTransform(k, 0, 0, k, 0, 0);
    c.save();
    if (shake > 0) c.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    drawSky(c, P, night);
    drawSea(c, P, night);
    for (let li = 0; li < 3; li++) {
      ships.filter((s) => s.lane === li).forEach((s) => drawShip(c, s, P, night));
      // зменшені «повітряні» хвильки між смугами
    }
    torps.forEach((tp) => drawTorp(c, tp));
    drawParts(c, night);
    texts.forEach((x) => {
      c.globalAlpha = Math.min(1, x.life / x.max * 1.6);
      c.font = "600 20px Oswald, sans-serif"; c.textAlign = "center";
      c.lineWidth = 4; c.strokeStyle = "rgba(20,10,0,0.7)"; c.strokeText(x.txt, x.x, x.y);
      c.fillStyle = x.color; c.fillText(x.txt, x.x, x.y);
    });
    c.globalAlpha = 1;
    if (flash > 0) {
      const g = c.createRadialGradient(flashX, flashY, 0, flashX, flashY, 260);
      g.addColorStop(0, `rgba(255,240,200,${flash * 2.4})`); g.addColorStop(1, "rgba(255,200,120,0)");
      c.fillStyle = g; c.fillRect(0, 0, W, H);
    }
    c.restore();
    // передній план: хвилі внизу, силует рубки
    const fg = c.createLinearGradient(0, H - 46, 0, H);
    fg.addColorStop(0, "rgba(0,20,25,0)"); fg.addColorStop(1, "rgba(0,20,25,0.55)");
    c.fillStyle = fg; c.fillRect(0, H - 46, W, 46);
    drawRadar(c);
    drawReticle(c, P);
    // віньєтка «перископа»
    const vg = c.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.62);
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, night ? "rgba(0,0,0,0.6)" : "rgba(10,25,20,0.42)");
    c.fillStyle = vg; c.fillRect(0, 0, W, H);
    c.fillStyle = "rgba(255,255,255,0.07)"; c.beginPath(); c.ellipse(W * 0.2, 30, 90, 14, -0.25, 0, 7); c.fill();
  };

  // ---------- цикл ----------
  const frame = (now) => {
    raf = 0;
    if (dead) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    update(dt);
    render();
    if (visible && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  const io = "IntersectionObserver" in window ? new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }, { threshold: 0.05 }) : null;
  if (io) io.observe(canvas);
  const onVis = () => { if (!document.hidden) kick(); };
  document.addEventListener("visibilitychange", onVis);

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    const nw = r.width < 560 ? 560 : 800;
    if (nw !== W) { W = nw; sight.x = clamp(sight.x, 0, W); ships = ships.filter(() => false); populate(); }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    k = canvas.width / W;
    cb.onSize && cb.onSize(W, H);
    kick();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  // ---------- події ----------
  const onMove = (e) => {
    const p = toLogical(e);
    if (e.pointerType === "touch") { if (touchAim) setSight(p.x, p.y - 44 / p.kk); }
    else setSight(p.x, p.y);
  };
  const onDown = (e) => {
    snd.ch.unlock();
    const p = toLogical(e);
    if (e.pointerType === "touch") {
      touchAim = true;
      try { canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      setSight(p.x, p.y - 44 / p.kk);
      return;
    }
    if (e.button !== 0) return;
    setSight(p.x, p.y);
    if (state === "play") fire(); else if (state === "idle") startGame();
  };
  const onUp = (e) => {
    if (e.pointerType !== "touch" || !touchAim) return;
    touchAim = false;
    if (state === "play") fire(); else if (state === "idle") startGame();
  };
  const onCancel = () => { touchAim = false; };
  const onKey = (e) => {
    const st = e.shiftKey ? 24 : 10;
    if (e.key === "ArrowLeft") setSight(sight.x - st, sight.y);
    else if (e.key === "ArrowRight") setSight(sight.x + st, sight.y);
    else if (e.key === "ArrowUp") setSight(sight.x, sight.y - st);
    else if (e.key === "ArrowDown") setSight(sight.x, sight.y + st);
    else if (e.key === " " || e.key === "Enter") { snd.ch.unlock(); if (state === "play") fire(); else if (state === "idle") startGame(); }
    else return;
    e.preventDefault();
  };
  canvas.style.touchAction = "pan-y";
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onCancel);
  canvas.addEventListener("keydown", onKey);

  setSight(W / 2, 250);
  populate();
  emit();
  resize();

  return {
    start: startGame,
    fire,
    state: () => state,
    destroy: () => {
      dead = true;
      if (raf) cancelAnimationFrame(raf);
      if (io) io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onCancel);
      canvas.removeEventListener("keydown", onKey);
      snd.stopAll();
    },
    // для автотестів
    _debug: () => ({ ships, torps, sight, W, H, LANES }),
    _sight: setSight,
  };
};
