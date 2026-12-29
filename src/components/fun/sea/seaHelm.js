// Перископ під вікном: синя колона, дві чорні ручки в хромованих обхватах і кнопка «Пуск» на лицьовому боці.
// Усе жорстко з'єднане й обертається навколо вертикальної осі колони. Щоб деталі правильно виглядали
// під будь-яким кутом, кожна з них — справжнє тривимірне тіло обертання, а не плаский малюнок.
// Координати: x — праворуч, y — вниз, z — до гравця; вісь колони проходить через (0, 0), камера трохи згори.
const CAM = 620;
const TILT = 0.15;
const TURN = 0.62; // найбільший кут повороту, рад
const SEG = 48; // граней по колу

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const RING = Array.from({ length: SEG + 1 }, (_, i) => [Math.cos((i / SEG) * Math.PI * 2), Math.sin((i / SEG) * Math.PI * 2)]);

// світло на хромі: що відбивається на висоті e (-1 — підлога, 1 — лампи)
const SKY = [[-1, 58, 66, 70], [-0.62, 168, 178, 183], [-0.2, 84, 94, 100], [-0.03, 34, 40, 44], [0.08, 128, 139, 145], [0.36, 226, 232, 235], [0.62, 255, 255, 255], [0.84, 196, 205, 209], [1, 112, 121, 126]];
const sky = (e) => {
  let i = 1;
  while (i < SKY.length - 1 && SKY[i][0] < e) i++;
  const a = SKY[i - 1], b = SKY[i], t = clamp((e - a[0]) / (b[0] - a[0]), 0, 1);
  return [1, 2, 3].map((k) => a[k] + (b[k] - a[k]) * t);
};
const LIGHT = [-0.36, -0.74, 0.57];

// n — нормаль, v — напрям на око, a — номер грані по колу, flat — торець
const chrome = (n, v, a, flat) => {
  const d = 2 * (n[0] * v[0] + n[1] * v[1] + n[2] * v[2]);
  if (!flat) return sky(-(d * n[1] - v[1]));
  // торець проточено на верстаті: відблиск розходиться від центра двома віялами
  const k = Math.cos((a / SEG) * Math.PI * 4 + 1.9 + n[0] * 3);
  return [168 + 62 * k, 177 + 60 * k, 182 + 58 * k];
};
const matte = (r, g, b, gloss, power) => (n, v) => {
  const dif = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
  const h = [LIGHT[0] + v[0], LIGHT[1] + v[1], LIGHT[2] + v[2]], len = Math.hypot(...h);
  const s = Math.pow(Math.max(0, (n[0] * h[0] + n[1] * h[1] + n[2] * h[2]) / len), power) * gloss, l = 0.34 + 0.8 * dif;
  return [r * l + s, g * l + s, b * l + s];
};
const fluted = (base) => (n, v, a) => { // поздовжні жолобки на гумі
  const m = a % 4, k = m === 0 ? 0.3 : m === 1 ? 1.35 : 1;
  return base(n, v).map((c) => c * k);
};
const GUM = matte(34, 38, 40, 92, 12), GUM_LIT = matte(62, 68, 70, 130, 12);
const RED = matte(222, 46, 32, 120, 22), RED_OFF = matte(150, 44, 36, 50, 22), HOLE = matte(12, 13, 14, 8, 10), DARK = matte(70, 12, 8, 30, 10);

export const drawHelm = (canvas, yaw, turn, { label = "", press = false, off = false } = {}) => {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.__key = ""; }
  const key = `${yaw.toFixed(3)}|${turn}|${label}|${press}|${off}`;
  if (canvas.__key === key) return;
  canvas.__key = key;

  const c = canvas.getContext("2d");
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, w, h);
  // поворот праворуч: права ручка йде до гравця, ліва від нього, а лицьовий бік колони — ліворуч
  const th = yaw * TURN, cos = Math.cos(th), sin = Math.sin(th);
  const cx = w / 2, cy = h * 0.47;
  const R = Math.min(52, w * 0.115), L = w * 0.385, r = Math.min(17, w * 0.044), B = Math.min(29, R * 0.56);
  const project = (x, y, z) => { const s = CAM / (CAM - z); return [cx + x * s, cy + (y + z * TILT) * s]; };

  // тіло обертання навколо горизонтальної осі axis, що виходить з осі колони.
  // rings: [відстань від осі колони, радіус]; відстань null — лінія прилягання до круглої колони.
  // parts: матеріал між сусідніми кільцями
  const solid = (axis, rings, parts) => {
    const [ax, az] = axis, ux = -az, uz = ax;
    const depth = (ring, i) => (ring[0] === null ? Math.sqrt(Math.max(0, R * R - (ring[1] * RING[i][0]) ** 2)) : ring[0]);
    const pts = rings.map((ring) => RING.map(([co, si], i) => {
      const d = depth(ring, i), u = ring[1] * co;
      return [ax * d + ux * u, ring[1] * si, az * d + uz * u];
    }));
    // Порядок малювання: від дальніх кілець до ближніх. Камера ділить вісь на дві частини: до точки eye деталі
    // дивляться на нас і йдуть від колони назовні, за нею — навпаки. Один порядок на всю ручку не годиться:
    // на середніх кутах обхват уже повернутий до нас, а кінець ручки ще ні, і крізь метал просвічує зайве.
    const eye = az * CAM, mid = (k) => ((rings[k][0] === null ? R : rings[k][0]) + rings[k + 1][0]) / 2;
    const all = parts.map((_, k) => k), order = [...all.filter((k) => mid(k) < eye), ...all.filter((k) => mid(k) >= eye).reverse()];
    const quads = [];
    order.forEach((k) => {
      const dd = (rings[k + 1][0] === null ? R : rings[k + 1][0]) - (rings[k][0] === null ? R : rings[k][0]), dr = rings[k + 1][1] - rings[k][1];
      const len = Math.hypot(dd, dr) || 1, nr = dd / len, na = -dr / len;
      for (let i = 0; i < SEG; i++) {
        const q = [pts[k][i], pts[k + 1][i], pts[k + 1][i + 1], pts[k][i + 1]];
        const mx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, mz = (q[0][2] + q[1][2] + q[2][2] + q[3][2]) / 4;
        const co = Math.cos(((i + 0.5) / SEG) * Math.PI * 2), si = Math.sin(((i + 0.5) / SEG) * Math.PI * 2);
        const n = [ax * na + ux * co * nr, si * nr, az * na + uz * co * nr];
        const vl = Math.hypot(mx, CAM * TILT, CAM - mz), v = [-mx / vl, (-CAM * TILT) / vl, (CAM - mz) / vl];
        if (n[0] * v[0] + n[1] * v[1] + n[2] * v[2] <= 0) continue; // грань дивиться від нас
        // чи затуляє цю грань колона: відрізок від грані до ока проти кола радіуса R
        const ex = -mx, ez = CAM - mz, t = clamp(-(mx * ex + mz * ez) / (ex * ex + ez * ez), 0, 1);
        const behind = t > 0 && Math.hypot(mx + ex * t, mz + ez * t) < R - 0.5;
        quads.push({ p: q.map((a) => project(...a)), col: parts[k](n, v, i, Math.abs(na) > 0.95), behind });
      }
    });
    return quads;
  };
  const paint = (quads) => quads.forEach(({ p, col }) => {
    c.fillStyle = c.strokeStyle = `rgb(${col.map((k) => Math.round(clamp(k, 0, 255))).join(",")})`;
    c.lineWidth = 0.7;
    c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); c.stroke();
  });
  // тінь круглої деталі на колоні
  const contact = ([ax, az], rad, dy) => {
    c.fillStyle = "rgba(2,10,26,0.2)";
    [1.04, 1.14].forEach((k) => {
      c.beginPath();
      RING.forEach(([co, si], i) => {
        const u = Math.min(R, Math.abs(rad * k * co)) * Math.sign(co), d = Math.sqrt(Math.max(0, R * R - u * u));
        const [x, y] = project(ax * d - az * u, rad * k * si + dy, az * d + ax * u);
        if (i) c.lineTo(x, y); else c.moveTo(x, y);
      });
      c.fill();
    });
  };

  const right = [cos, sin], left = [-cos, -sin], front = [-sin, cos];
  const handle = (axis, side) => {
    const held = turn === side, gum = fluted(held ? GUM_LIT : GUM), end = held ? GUM_LIT : GUM;
    const f = r * 1.6, m = r * 1.2, g = r * 0.95;
    return solid(axis,
      // обхват: фланець на колоні, фаска, торець, втулка, фаска, торець; з нього виходить гума
      [[null, f], [R + 6, f], [R + 8, f - 2], [R + 8, m], [R + 21, m], [R + 23, m - 1.6], [R + 23, g], [L - 6, r], [L - 1.5, r * 0.9], [L, r * 0.72], [L, r * 0.3], [L - 2, r * 0.24], [L - 2, 0.01]],
      [chrome, chrome, chrome, chrome, chrome, chrome, gum, end, end, end, HOLE, HOLE]);
  };
  const grips = [{ axis: right, side: 1 }, { axis: left, side: -1 }].map((g) => ({ ...g, quads: handle(g.axis, g.side) }));
  if (sin > 0) grips.reverse(); // спершу дальня

  // м'яка тінь від ручок на панелі
  c.lineCap = "round";
  [[r * 2.9, 0.07], [r * 2.2, 0.09], [r * 1.5, 0.12]].forEach(([lw, a]) => {
    const p = project(-L * 0.96 * cos, 0, -L * 0.96 * sin), q = project(L * 0.96 * cos, 0, L * 0.96 * sin);
    c.strokeStyle = `rgba(10,16,20,${a})`; c.lineWidth = lw;
    c.beginPath(); c.moveTo(p[0] + 5, p[1] + r + 9); c.lineTo(q[0] + 5, q[1] + r + 9); c.stroke();
  });
  c.lineCap = "butt";

  // Обидві ручки малюємо цілими, зверху колону, а тоді в її межах ще раз ті грані, що стоять перед нею.
  // Так жодна деталь не розрізана на «за колоною» і «перед колоною» посеред металу.
  grips.forEach((g) => paint(g.quads));
  const inFront = (g) => {
    c.save();
    c.beginPath(); c.rect(cx - R - 0.5, 0, R * 2 + 1, h); c.clip();
    paint(g.quads.filter((q) => !q.behind));
    c.restore();
  };

  // колона
  const bottom = h - 15, ry = R * 0.2;
  const body = (rad, y0, y1, stops) => {
    const g = c.createLinearGradient(cx - rad, 0, cx + rad, 0);
    stops.forEach(([o, col]) => g.addColorStop(o, col));
    c.fillStyle = g;
    c.beginPath(); c.moveTo(cx - rad, y0); c.lineTo(cx - rad, y1); c.ellipse(cx, y1, rad, rad * 0.2, 0, Math.PI, 0, true); c.lineTo(cx + rad, y0); c.closePath(); c.fill();
  };
  c.fillStyle = "rgba(8,14,18,0.35)"; c.beginPath(); c.ellipse(cx + 4, bottom + 5, R + 12, ry + 4, 0, 0, 7); c.fill();
  body(R + 6, bottom - 8, bottom, [[0, "#3b4347"], [0.2, "#eef3f5"], [0.34, "#ffffff"], [0.55, "#98a3a8"], [0.8, "#4b5559"], [1, "#a9b3b7"]]);
  body(R, -4, bottom - 7, [[0, "#03204a"], [0.12, "#0a4594"], [0.3, "#3b8be4"], [0.4, "#1b68c4"], [0.7, "#0a438f"], [0.92, "#04234f"], [1, "#0d4a9b"]]);
  // гвинти їдуть разом із лицьовим боком колони
  [-0.98, 0.98, -0.86, 0.86].forEach((a0, i) => {
    const a = a0 - th, k = Math.cos(a);
    if (k < 0.12) return;
    const x = cx + Math.sin(a) * R, y = (i < 2 ? 11 : bottom - 17) + k * ry * 0.6;
    c.fillStyle = "#0a2c5c"; c.beginPath(); c.ellipse(x, y + 0.8, 4 * k, 4, 0, 0, 7); c.fill();
    c.fillStyle = "#cdd6da"; c.beginPath(); c.ellipse(x, y, 3 * k, 3, 0, 0, 7); c.fill();
    c.strokeStyle = "#444e53"; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x - 2 * k, y - 1.4); c.lineTo(x + 2 * k, y + 1.4); c.stroke();
  });
  const sh = c.createLinearGradient(0, 0, 0, 16);
  sh.addColorStop(0, "rgba(0,0,0,0.5)"); sh.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = sh; c.fillRect(cx - R, 0, R * 2, 16);

  // кнопка: хромоване кільце на колоні й червоний ковпачок, що втоплюється
  c.save();
  c.beginPath(); c.rect(cx - R, 0, R * 2, bottom - 7); c.clip();
  contact(front, B + 4, 5);
  grips.forEach((g) => { if (g.axis[1] > 0.02) contact(g.axis, r * 1.6, 5); });
  c.restore();
  // дальня ручка стоїть за кнопкою, ближня — перед нею
  inFront(grips[0]);
  const top = R + (press ? 7 : 12), red = off ? RED_OFF : RED;
  paint(solid(front,
    [[null, B + 4], [R + 3, B + 4], [R + 5, B + 2.4], [R + 5, B], [R + 2, B], [top - 3, B - 0.6], [top - 1, B - 2.4], [top, B * 0.72], [top + 0.8, B * 0.4], [top + 1, 0.01]],
    [chrome, chrome, chrome, DARK, DARK, red, red, red, red]));
  // напис лежить на ковпачку й скорочується разом із ним
  const z = cos * (top + 1), s = CAM / (CAM - z), at = project(-sin * (top + 1), 0, z);
  if (label) {
    c.save();
    c.transform(cos * s, sin * TILT * s, 0, s, at[0], at[1]);
    c.font = '600 14px "Oswald", sans-serif'; c.textAlign = "center"; c.textBaseline = "middle";
    if ("letterSpacing" in c) c.letterSpacing = "1.2px";
    const k = Math.min(1, (B * 1.45) / c.measureText(label).width);
    c.scale(k, k);
    c.fillStyle = "rgba(70,8,4,0.55)"; c.fillText(label, 0.6, 2);
    c.fillStyle = off ? "rgba(255,255,255,0.72)" : "#fff"; c.fillText(label, 0.6, 1);
    c.restore();
  }

  inFront(grips[1]);
  // стрілки-підказки лежать на лицьовому боці гуми
  grips.forEach(({ axis: [ax, az], side }) => {
    const d0 = (R + 23 + L) / 2, fz = side; // лицьова твірна ручки
    const pt = (d, y) => { const u = Math.sqrt(r * r - y * y) * fz; return project(ax * (d0 + d) - az * u, y, az * (d0 + d) + ax * u); };
    c.fillStyle = turn === side ? "#ffd979" : "rgba(238,243,243,0.82)";
    c.beginPath(); c.moveTo(...pt(8, 0)); c.lineTo(...pt(-5, -7)); c.lineTo(...pt(-5, 7)); c.closePath(); c.fill();
  });

  // справжня кнопка сторінки невидима й стоїть рівно над намальованою
  const box = canvas.parentElement.style;
  box.setProperty("--fx", `${at[0].toFixed(1)}px`); box.setProperty("--fy", `${at[1].toFixed(1)}px`); box.setProperty("--fk", (cos * s).toFixed(3));
};
