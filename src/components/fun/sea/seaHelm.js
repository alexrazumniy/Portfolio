// Перископ під вікном: синя колона з двома чорними ручками в хромованих гніздах, як на справжньому автоматі.
// Усе жорстко з'єднане й обертається навколо однієї осі — вертикальної осі колони.
// Координати: x — праворуч, z — до гравця, вісь колони проходить через (0, 0); камера дивиться трохи згори.
const CAM = 620;
const TILT = 0.15;
export const HELM_TURN = 0.62; // найбільший кут повороту, рад

const lerp = (a, b, t) => a + (b - a) * t;

export const drawHelm = (canvas, yaw, turn) => {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.__key = ""; }
  const key = `${yaw.toFixed(3)}|${turn}`;
  if (canvas.__key === key) return;
  canvas.__key = key;

  const c = canvas.getContext("2d");
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, w, h);
  const th = yaw * HELM_TURN, cos = Math.cos(th), sin = Math.sin(th);
  const cx = w / 2, cy = h * 0.47;
  const R = Math.min(52, w * 0.115), L = w * 0.385, r = Math.min(17, w * 0.044);
  const at = (d) => { // точка на осі ручок на відстані d від колони (праворуч — додатна)
    const z = d * sin, s = CAM / (CAM - z);
    return { x: cx + d * cos * s, y: cy + z * TILT * s, s, z };
  };

  // тінь на панелі
  c.lineCap = "round";
  [[r * 2.9, 0.07], [r * 2.2, 0.09], [r * 1.5, 0.12]].forEach(([lw, a]) => {
    const p = at(-L * 0.96), q = at(L * 0.96);
    c.strokeStyle = `rgba(10,16,20,${a})`; c.lineWidth = lw;
    c.beginPath(); c.moveTo(p.x + 5, p.y + r + 9); c.lineTo(q.x + 5, q.y + r + 9); c.stroke();
  });
  c.lineCap = "butt";

  // циліндр або конус уздовж осі ручки: stops — розподіл світла впоперек, згори вниз
  const tube = (d0, d1, r0, r1, stops) => {
    const a = at(d0), b = at(d1), ra = r0 * a.s, rb = r1 * b.s;
    const side = Math.sign(d1), ex = Math.abs(sin); // наскільки торець повернуто до нас
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / len * side, ny = (b.x - a.x) / len * side;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, m = Math.max(ra, rb);
    const g = c.createLinearGradient(mx - nx * m, my - ny * m, mx + nx * m, my + ny * m);
    stops.forEach(([o, col]) => g.addColorStop(o, col));
    const ang = Math.atan2(ny, nx) - Math.PI / 2;
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(a.x - nx * ra, a.y - ny * ra); c.lineTo(b.x - nx * rb, b.y - ny * rb);
    c.ellipse(b.x, b.y, Math.max(1.5, rb * ex), rb, ang, -Math.PI / 2, Math.PI / 2, side < 0);
    c.lineTo(a.x + nx * ra, a.y + ny * ra);
    c.ellipse(a.x, a.y, Math.max(1.5, ra * ex), ra, ang, Math.PI / 2, -Math.PI / 2, side > 0);
    c.fill();
    return { a, b, ra, rb, nx, ny, ang, ex, side };
  };

  const RUBBER = [[0, "#050606"], [0.1, "#1d2022"], [0.22, "#6d7477"], [0.3, "#3a3f42"], [0.5, "#17191a"], [0.78, "#070808"], [0.92, "#202527"], [1, "#0b0c0d"]];
  const RUBBER_LIT = [[0, "#0a0b0b"], [0.1, "#34393b"], [0.22, "#a7b0b3"], [0.3, "#5a6265"], [0.5, "#26292b"], [0.78, "#0d0e0f"], [0.92, "#363c3f"], [1, "#141617"]];
  const CHROME = [[0, "#4a5256"], [0.12, "#dfe6e8"], [0.26, "#ffffff"], [0.42, "#9aa4a8"], [0.52, "#2e3538"], [0.6, "#59636a"], [0.8, "#c3ccd0"], [1, "#3a4246"]];

  const grip = (side) => {
    const held = turn === side;
    const g = tube(side * (R + 8), side * L, r * 0.94, r, held ? RUBBER_LIT : RUBBER);
    // поздовжні жолобки, як на справжній ручці: темна борозна й світла грань
    for (let i = 0; i < 6; i++) {
      const o = Math.sin(lerp(-1.05, 1.15, i / 5));
      const line = (k, col, lw) => {
        const oa = (o + k) * g.ra, ob = (o + k) * g.rb, p = at(side * (R + 26)), q = at(side * (L - 7));
        c.strokeStyle = col; c.lineWidth = lw;
        c.beginPath(); c.moveTo(p.x + g.nx * oa, p.y + g.ny * oa); c.lineTo(q.x + g.nx * ob, q.y + g.ny * ob); c.stroke();
      };
      line(0, "rgba(0,0,0,0.75)", 1.7); line(0.085, `rgba(255,255,255,${o < 0.2 ? 0.2 : 0.07})`, 0.9);
    }
    // торець видно, коли ручка дивиться на гравця
    const near = sin * side > 0;
    if (near && g.ex > 0.04) {
      const e = g.b, cap = c.createLinearGradient(e.x, e.y - g.rb, e.x, e.y + g.rb);
      cap.addColorStop(0, "#565d60"); cap.addColorStop(0.45, "#24282a"); cap.addColorStop(1, "#0c0d0e");
      c.fillStyle = cap; c.beginPath(); c.ellipse(e.x, e.y, g.rb * g.ex, g.rb, g.ang, 0, 7); c.fill();
      c.strokeStyle = "rgba(200,210,214,0.35)"; c.lineWidth = 1; c.stroke();
      c.strokeStyle = "rgba(0,0,0,0.6)"; c.beginPath(); c.ellipse(e.x, e.y, g.rb * g.ex * 0.55, g.rb * 0.55, g.ang, 0, 7); c.stroke();
    }
    // хромоване гніздо: широкий фланець біля колони й вужча втулка
    tube(side * (R + 6), side * (R + 24), r * 1.28, r * 1.08, CHROME);
    tube(side * (R - 4), side * (R + 9), r * 1.62, r * 1.42, CHROME);
    // стрілка-підказка, витиснена на гумі
    const m = at(side * (R + L) * 0.56), k = m.s * cos;
    c.fillStyle = held ? "#ffd979" : "rgba(238,243,243,0.82)";
    c.beginPath(); c.moveTo(m.x + side * 8 * k, m.y); c.lineTo(m.x - side * 5 * k, m.y - 7 * m.s); c.lineTo(m.x - side * 5 * k, m.y + 7 * m.s); c.closePath(); c.fill();
  };

  const column = () => {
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
    // гвинти на колоні їдуть разом із нею — видно, що крутиться саме вона
    [-1.15, 1.15, -0.95, 0.95].forEach((a0, i) => {
      const a = a0 + th;
      if (Math.cos(a) < 0.12) return;
      const x = cx + Math.sin(a) * R, y = (i < 2 ? 11 : bottom - 17) + Math.cos(a) * ry * 0.6, k = Math.cos(a);
      c.fillStyle = "#0a2c5c"; c.beginPath(); c.ellipse(x, y + 0.8, 4 * k, 4, 0, 0, 7); c.fill();
      c.fillStyle = "#cdd6da"; c.beginPath(); c.ellipse(x, y, 3 * k, 3, 0, 0, 7); c.fill();
      c.strokeStyle = "#444e53"; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x - 2 * k, y - 1.4); c.lineTo(x + 2 * k, y + 1.4); c.stroke();
    });
    const sh = c.createLinearGradient(0, 0, 0, 16);
    sh.addColorStop(0, "rgba(0,0,0,0.5)"); sh.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = sh; c.fillRect(cx - R, 0, R * 2, 16);
  };

  // дальня ручка ховається за колону, ближня її перекриває
  const nearSide = sin >= 0 ? 1 : -1;
  grip(-nearSide);
  column();
  grip(nearSide);
};
