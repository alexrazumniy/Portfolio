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

// хмара — купа напівпрозорих мазків: світлі зверху, сірі знизу
const cloud = (c, x, y, w, r) => {
  const h = w * 0.3;
  [["rgba(105,130,128,0.10)", 0.1, 46], ["rgba(214,216,200,0.16)", -0.12, 70], ["rgba(250,246,230,0.20)", -0.3, 60]].forEach(([col, dy, n]) => {
    c.fillStyle = col;
    for (let i = 0; i < n; i++) {
      const f = r() * 2 - 1, up = Math.pow(1 - f * f, 0.7) * (0.55 + 0.45 * Math.sin(f * 7 + x));
      const px = x + f * w * 0.5, py = y - r() * h * up + dy * h * up, s = w * (0.035 + 0.075 * up * r());
      c.beginPath(); c.ellipse(px, py, s * 1.5, s * 0.85, (r() - 0.5) * 0.7, 0, 7); c.fill();
    }
  });
};

const paintWall = () => {
  const [cv, c] = make(1024, 512);
  const r = rng(77);
  const g = c.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, "#6f9f9c"); g.addColorStop(0.5, "#93aca2"); g.addColorStop(0.85, "#b9b5a0"); g.addColorStop(1, "#c0ab90");
  c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
  grime(c, 1024, 512, r, 2600, 0.05);
  [[190, 210, 190], [360, 130, 130], [400, 262, 120], [640, 120, 190], [800, 165, 150], [880, 265, 190], [80, 285, 130], [700, 310, 130], [300, 325, 110]].forEach(([x, y, w]) => cloud(c, x, y, w, r));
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
  const [cv, k] = make(S, S);
  const ragged = (x0, y0, x1, y1, amp, n = 6) => { // ламана лінія зсувом середин
    let pts = [[x0, y0], [x1, y1]];
    for (let i = 0; i < n; i++) {
      const out = [pts[0]];
      for (let j = 1; j < pts.length; j++) { const [ax, ay] = pts[j - 1], [bx, by] = pts[j]; out.push([(ax + bx) / 2 + (r() - 0.5) * amp, (ay + by) / 2 + (r() - 0.5) * amp * 0.5], [bx, by]); }
      pts = out; amp *= 0.55;
    }
    return pts;
  };
  const peak = (cx, w, h, snow) => {
    const top = S - h;
    k.clearRect(0, 0, S, S);
    const L = ragged(cx, top, cx - w / 2, S, w * 0.17), R = ragged(cx, top, cx + w / 2, S, w * 0.17);
    const ridge = ragged(cx, top, cx + w * (r() - 0.35) * 0.25, S, w * 0.24);
    poly(k, [...L, ...R.slice().reverse()], pal[1]);
    k.globalCompositeOperation = "source-atop";
    poly(k, [...ridge, ...R.slice().reverse()], pal[3]);
    // мазки вздовж схилу: теплі на освітленому боці, холодні в тіні, темніші до підніжжя
    for (let i = 0; i < 420; i++) {
      const f = Math.pow(r(), 0.8), side = r() * 2 - 1, x = cx + side * f * w * 0.5, y = top + f * h, len = h * (0.03 + r() * 0.09), lit = side < 0.02;
      k.strokeStyle = r() < 0.5 ? pal[lit ? 1 : 2] : lit ? (r() < 0.4 ? pal[5] : pal[0]) : (r() < 0.5 ? pal[3] : pal[0]);
      k.globalAlpha = 0.2 + r() * 0.5; k.lineWidth = 1.5 + r() * 7;
      k.beginPath(); k.moveTo(x, y); k.quadraticCurveTo(x + side * len * 0.2, y + len * 0.5, x + side * len * 0.75, y + len); k.stroke();
    }
    k.globalAlpha = 1;
    // розколини
    for (let i = 0; i < 6; i++) {
      const f = 0.1 + r() * 0.45, x = cx + (r() - 0.5) * w * f;
      k.strokeStyle = "rgba(18,8,5,0.6)"; k.lineWidth = 1.5 + r() * 2.5;
      k.beginPath(); ragged(x, top + h * f, x + (r() - 0.5) * w * 0.3, top + h * (f + 0.35), w * 0.09, 4).forEach(([px, py]) => k.lineTo(px, py)); k.stroke();
    }
    if (snow) {
      const cap = ragged(cx - w * 0.16, top + h * 0.2, cx + w * 0.15, top + h * 0.17, w * 0.2, 5);
      poly(k, [[cx - w * 0.2, top - 9], ...cap, [cx + w * 0.2, top - 9]], "#e9e3d1");
      poly(k, [[cx + 2, top - 9], [cx + w * 0.02, top + h * 0.12], [cx + w * 0.15, top + h * 0.17], [cx + w * 0.2, top - 9]], "rgba(120,125,125,0.5)");
    }
    const g = k.createLinearGradient(0, top, 0, S); g.addColorStop(0, "rgba(20,8,5,0)"); g.addColorStop(1, "rgba(20,8,5,0.6)");
    k.fillStyle = g; k.fillRect(0, 0, S, S);
    k.globalCompositeOperation = "source-over";
    c.drawImage(cv, 0, 0);
  };
  peak(S * 0.66, S * 0.62, S * 0.66, pal[4]);
  peak(S * 0.32, S * 0.6, S * 0.92, pal[4]);
  peak(S * 0.55, S * 0.62, S * 0.36, false);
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
  paintRock(c, 0, 256, 512, 321, ["#5e2812", "#c06a30", "#7a3418", "#35160d", true, "#e0935a"]);
  paintRock(c, 512, 256, 512, 88, ["#1f1712", "#4a3626", "#2a1c15", "#120d0b", false, "#6b5540"]);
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
