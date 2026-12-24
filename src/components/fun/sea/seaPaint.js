// Декорації автомата, намальовані кодом: задник із хмарами, скелі, кораблі, море, табло «ГРА».
// Віддає полотна, які seaScene.js завантажує у відеокарту як текстури.
const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

const make = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };

const poly = (c, pts, fill) => { c.beginPath(); pts.forEach(([x, y], n) => (n ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = fill; c.fill(); };

// мазки пензля й потертості, щоб фарба не виглядала пласкою
const grime = (c, w, h, r, n, alpha) => {
  for (let i = 0; i < n; i++) {
    c.fillStyle = r() < 0.5 ? `rgba(255,250,225,${alpha * r()})` : `rgba(10,25,25,${alpha * r()})`;
    c.fillRect(r() * w, r() * h, 2 + r() * 38, 1 + r() * 2);
  }
};

const cloud = (c, x, y, w, r) => {
  const h = w * 0.24;
  const g = c.createLinearGradient(0, y - h * 1.6, 0, y + 4);
  g.addColorStop(0, "#f1eee0"); g.addColorStop(0.6, "#d5dccf"); g.addColorStop(1, "#93aca4");
  c.fillStyle = g;
  c.beginPath(); c.moveTo(x - w / 2, y);
  const n = 6;
  let px = x - w / 2;
  for (let i = 0; i < n; i++) {
    const nx = x - w / 2 + (w * (i + 1)) / n;
    const top = y - h * Math.sin(((i + 0.5) / n) * Math.PI) * (1.1 + r() * 0.9);
    c.bezierCurveTo(px - w * 0.03, top, nx + w * 0.03, top - h * 0.1, nx, i === n - 1 ? y : y - h * 0.35 * Math.sin(((i + 1) / n) * Math.PI));
    px = nx;
  }
  c.closePath(); c.fill();
  c.strokeStyle = "rgba(70,100,95,0.35)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - w * 0.42, y - 1); c.lineTo(x + w * 0.42, y - 1); c.stroke();
};

const paintWall = () => {
  const [cv, c] = make(1024, 512);
  const r = rng(77);
  const g = c.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, "#6f9f9c"); g.addColorStop(0.5, "#93aca2"); g.addColorStop(0.85, "#b9b5a0"); g.addColorStop(1, "#c0ab90");
  c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
  grime(c, 1024, 512, r, 2600, 0.05);
  [[190, 210, 190], [360, 130, 130], [430, 245, 120], [610, 215, 210], [800, 165, 150], [880, 265, 190], [80, 285, 130], [700, 310, 130], [300, 325, 110]].forEach(([x, y, w]) => cloud(c, x, y, w, r));
  grime(c, 1024, 512, r, 900, 0.07);
  return cv;
};

const paintSide = () => {
  const [cv, c] = make(512, 512);
  const r = rng(41);
  const g = c.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, "#6b9891"); g.addColorStop(0.6, "#8ba497"); g.addColorStop(1, "#8a8f79");
  c.fillStyle = g; c.fillRect(0, 0, 512, 512);
  grime(c, 512, 512, r, 2200, 0.08);
  [[380, 170, 110], [250, 250, 130], [430, 290, 90], [120, 190, 150]].forEach(([x, y, w]) => cloud(c, x, y, w, r));
  // крижані вершини, намальовані просто на стіні
  [[430, 512, 90, 150], [300, 512, 130, 190], [120, 512, 170, 230]].forEach(([x, y, w, h]) => {
    poly(c, [[x - w / 2, y], [x - w * 0.12, y - h * 0.8], [x, y - h], [x + w * 0.16, y - h * 0.72], [x + w / 2, y]], "#6d7a68");
    poly(c, [[x - w * 0.17, y - h * 0.7], [x, y - h], [x + w * 0.2, y - h * 0.65], [x + w * 0.06, y - h * 0.72], [x - w * 0.03, y - h * 0.6]], "#e4e5d6");
  });
  return cv;
};

// хвилі: довгі смуги, що звужуються до обрію (u — ширина ящика, v — глибина)
const paintSea = () => {
  const [cv, c] = make(1024, 1024);
  const r = rng(1234);
  const g = c.createLinearGradient(0, 0, 0, 1024);
  g.addColorStop(0, "#2d6a69"); g.addColorStop(0.5, "#1c4f52"); g.addColorStop(1, "#143c44");
  c.fillStyle = g; c.fillRect(0, 0, 1024, 1024);
  const cols = ["#0d3036", "#3d7f7a", "#c9d3c8", "#123c40", "#7fa8a2", "#0a262c", "#e2e6da", "#2a6664"];
  for (let i = 0; i < 95; i++) {
    const y = r() * 1024, x0 = r() * 1200 - 260, len = 240 + r() * 620, th = 5 + r() * 24;
    const a1 = r() * 6, a2 = r() * 6;
    c.fillStyle = cols[Math.floor(r() * cols.length)];
    c.globalAlpha = 0.45 + r() * 0.45;
    // двічі, щоб стик текстури по горизонталі був непомітний
    [0, -1024, 1024].forEach((off) => {
      c.beginPath();
      for (let k = 0; k <= 24; k++) { const f = k / 24; c.lineTo(off + x0 + len * f, y + Math.sin(f * 7 + a1) * 9 - th * Math.sin(f * Math.PI) * 0.5); }
      for (let k = 24; k >= 0; k--) { const f = k / 24; c.lineTo(off + x0 + len * f, y + Math.sin(f * 7 + a1) * 9 + th * Math.sin(f * Math.PI) * (0.5 + 0.3 * Math.sin(f * 11 + a2))); }
      c.fill();
    });
  }
  c.globalAlpha = 1;
  return cv;
};

const paintRock = (c, ox, oy, S, seed, pal) => {
  const r = rng(seed);
  c.save(); c.translate(ox, oy); c.beginPath(); c.rect(2, 2, S - 4, S - 4); c.clip();
  const peak = (cx, w, h, snow) => {
    const top = S - h, L = [], R = [];
    for (let i = 0; i <= 9; i++) {
      const f = i / 9;
      L.push([cx - (w / 2) * Math.pow(f, 0.85) + (r() - 0.5) * w * 0.07 * (i ? 1 : 0), top + h * f]);
      R.push([cx + (w / 2) * Math.pow(f, 0.8) + (r() - 0.5) * w * 0.07 * (i ? 1 : 0), top + h * f]);
    }
    const g = c.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
    g.addColorStop(0, pal[0]); g.addColorStop(0.48, pal[1]); g.addColorStop(0.56, pal[2]); g.addColorStop(1, pal[3]);
    poly(c, [...L, ...R.reverse()], g);
    // гострі грані
    for (let i = 0; i < 16; i++) {
      const f = 0.12 + r() * 0.8, side = r() < 0.5 ? -1 : 1, x = cx + side * r() * (w / 2) * f * 0.8, y = top + h * f, l = h * (0.08 + r() * 0.2);
      poly(c, [[x, y], [x + w * 0.05 * side, y + l], [x - w * 0.05 * side, y + l * 1.15]], r() < 0.55 ? "rgba(20,8,4,0.38)" : "rgba(255,190,110,0.2)");
    }
    c.strokeStyle = "rgba(15,6,4,0.55)"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(cx, top); for (let i = 1; i < 7; i++) c.lineTo(cx + (r() - 0.5) * w * 0.16, top + (h * i) / 7); c.stroke();
    if (snow) poly(c, [[cx, top], [cx + w * 0.13, top + h * 0.2], [cx + w * 0.07, top + h * 0.17], [cx + w * 0.03, top + h * 0.27], [cx - w * 0.03, top + h * 0.18], [cx - w * 0.1, top + h * 0.25], [cx - w * 0.12, top + h * 0.17]], "#efe9d8");
  };
  peak(S * 0.3, S * 0.62, S * 0.93, pal[4]);
  peak(S * 0.66, S * 0.6, S * 0.68, pal[4]);
  peak(S * 0.48, S * 0.5, S * 0.42, false);
  c.restore();
};

// силуети: ніс праворуч, ватерлінія на 112 px комірки 256×128
const SHIPS = [
  (c) => { // сторожовий катер
    poly(c, [[62, 126], [54, 90], [168, 90], [204, 80], [182, 126]], "#5b1d17");
    poly(c, [[56, 98], [54, 86], [168, 86], [206, 76], [198, 98]], "#24302f");
    poly(c, [[84, 87], [88, 72], [146, 72], [154, 87]], "#2f3b38"); poly(c, [[100, 73], [104, 60], [132, 60], [138, 73]], "#25302e");
    c.fillRect(116, 34, 3, 28); c.fillRect(108, 42, 19, 2.5); c.fillRect(160, 78, 12, 9); c.fillRect(168, 79, 20, 2.5); c.fillRect(64, 78, 11, 9);
  },
  (c) => { // есмінець
    poly(c, [[34, 126], [24, 88], [196, 88], [238, 76], [212, 126]], "#5b1d17");
    poly(c, [[26, 97], [24, 84], [196, 84], [240, 72], [230, 97]], "#222d2e");
    poly(c, [[70, 85], [74, 70], [168, 70], [176, 85]], "#2e3a39"); poly(c, [[122, 71], [126, 50], [158, 50], [164, 71]], "#26312f");
    poly(c, [[88, 71], [92, 48], [108, 48], [110, 71]], "#1d2726");
    c.fillRect(140, 18, 3.5, 34); c.fillRect(130, 27, 24, 3); c.fillRect(134, 35, 16, 2.5); c.fillRect(66, 30, 2.5, 42);
    c.fillRect(182, 74, 16, 10); c.fillRect(194, 74, 26, 3); c.fillRect(46, 75, 16, 10); c.fillRect(26, 75, 26, 3);
  },
  (c) => { // транспорт
    poly(c, [[24, 126], [14, 84], [208, 84], [248, 72], [224, 126]], "#143f33");
    poly(c, [[16, 94], [14, 80], [208, 80], [250, 68], [240, 94]], "#222c2a");
    poly(c, [[34, 81], [36, 52], [84, 52], [88, 81]], "#303b36"); poly(c, [[42, 53], [44, 40], [72, 40], [76, 53]], "#283330");
    poly(c, [[52, 41], [54, 20], [68, 20], [70, 41]], "#1c2523");
    c.fillRect(108, 70, 34, 11); c.fillRect(154, 70, 34, 11); c.fillRect(146, 28, 3.5, 52); c.fillRect(204, 34, 3, 46);
    c.strokeStyle = "#1d2625"; c.lineWidth = 2; c.beginPath(); c.moveTo(148, 30); c.lineTo(112, 62); c.moveTo(148, 30); c.lineTo(186, 62); c.stroke();
  },
];

const paintBurst = (c, ox, oy, S) => {
  const r = rng(9);
  c.save(); c.translate(ox + S / 2, oy + S * 0.86);
  [["#c81d08", 0.8, 0.62], ["#ff6a10", 0.68, 0.52], ["#ffc21e", 0.54, 0.4], ["#fff6cf", 0.36, 0.26]].forEach(([col, R, q]) => {
    c.beginPath(); c.moveTo(-S * R * 0.56, 0);
    const n = 15;
    for (let i = 0; i <= n; i++) {
      const a = Math.PI - (Math.PI * i) / n, b = a - Math.PI / n / 2;
      const o = S * R * (0.82 + r() * 0.18);
      c.lineTo(Math.cos(a) * o * 0.58, -Math.sin(a) * o); c.lineTo(Math.cos(b) * S * q * 0.58, -Math.sin(b) * S * q);
    }
    c.lineTo(S * R * 0.56, 0); c.closePath(); c.fillStyle = col; c.fill();
  });
  c.restore();
};

const paintSprites = (labels) => {
  const [cv, c] = make(1024, 1024);
  SHIPS.forEach((draw, i) => {
    c.save(); c.translate(i * 256, 0); c.fillStyle = "#1f2928"; draw(c);
    // світло згори ледь торкається палуби
    c.globalCompositeOperation = "source-atop";
    const g = c.createLinearGradient(0, 16, 0, 126); g.addColorStop(0, "rgba(190,230,215,0.4)"); g.addColorStop(0.5, "rgba(150,190,180,0.1)"); g.addColorStop(1, "rgba(0,0,0,0.25)");
    c.fillStyle = g; c.fillRect(0, 0, 256, 128); c.restore();
  });
  paintRock(c, 0, 256, 512, 321, ["#5e2812", "#c06a30", "#7a3418", "#2c120b", true]);
  paintRock(c, 512, 256, 512, 88, ["#1f1712", "#4a3626", "#2a1c15", "#0f0b0a", false]);
  c.textAlign = "center"; c.textBaseline = "middle";
  labels.forEach((txt, i) => {
    c.fillStyle = "#fff3cf"; c.font = `600 ${i ? 62 : 92}px Oswald, "Arial Narrow", sans-serif`;
    c.fillText(txt, 256, 768 + 64 + i * 128, 470);
  });
  paintBurst(c, 512, 768, 256);
  return cv;
};

const paintNoise = () => {
  const [cv, c] = make(256, 256);
  const r = rng(5);
  const img = c.createImageData(256, 256);
  // плавний шум, що безшовно повторюється: сума косинусів із цілими частотами
  const waves = Array.from({ length: 34 }, () => [Math.round((r() - 0.5) * 18), Math.round((r() - 0.5) * 18), r() * 6.28, r() * 6.28]);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    let a = 0, b = 0;
    waves.forEach(([fx, fy, p, q]) => { const s = ((x * fx + y * fy) / 256) * 6.28318; a += Math.cos(s + p); b += Math.cos(s + q); });
    const i = (y * 256 + x) * 4;
    img.data[i] = 128 + a * 14; img.data[i + 1] = 128 + b * 14; img.data[i + 2] = r() * 255; img.data[i + 3] = 255;
  }
  c.putImageData(img, 0, 0);
  return cv;
};

export const paintAll = (labels) => ({ tWall: paintWall(), tSide: paintSide(), tSea: paintSea(), tSpr: paintSprites(labels), tNoise: paintNoise() });
