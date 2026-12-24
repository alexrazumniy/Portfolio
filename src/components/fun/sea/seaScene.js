// Нутро автомата: справжній тривимірний «ящик» із задником, бічними стінами, скелями,
// кораблями на ланцюгу та скляним морем із відбиттями. Усе рахує один фрагментний шейдер (WebGL 1).
import { paintAll } from "./seaPaint";

// Розміри ящика в умовних одиницях; рушій користується ними ж, щоб приціл точно збігався з картинкою.
export const BOX = { half: 4.2, depth: 10, top: 3.3, water: -1.1, shipZ: 9.2, focal: 1.62, headR: 0.5 };
export const SHIP_W = 1.45;
const MAX_SHIPS = 3;

const f1 = (n) => n.toFixed(4);
const VERT = "attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }";
const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uT, uYaw, uLamp, uSign, uBonus;
uniform vec4 uShip[${MAX_SHIPS}];  // x, тип, напрям, видимість
uniform vec3 uBlast;               // x, сила, розмір
uniform vec4 uTorp;                // x, z, яскравість, нахил курсу
uniform sampler2D tWall, tSide, tSea, tSpr, tNoise;
const float W = ${f1(BOX.half)}, D = ${f1(BOX.depth)}, TOP = ${f1(BOX.top)}, H = ${f1(BOX.water)}, SZ = ${f1(BOX.shipZ)};

vec3 lampTint() { return mix(vec3(1.0, 0.42, 0.12), vec3(1.0), smoothstep(0.0, 0.8, uLamp)) * uLamp; }

// дві лампи під стелею: холодні конуси згори й тепле розсіяне світло біля води
vec3 stage(vec3 p) {
  float down = TOP - p.y;
  float w = 0.7 + down * 0.42;
  float a = exp(-pow((p.x + 2.0) / w, 2.0)) + exp(-pow((p.x - 2.0) / w, 2.0)) + 0.35 * exp(-p.x * p.x / 3.0);
  vec3 cool = vec3(0.66, 1.06, 0.98) * a * exp(-down * 0.42) * 1.25;
  vec3 warm = vec3(0.95, 0.82, 0.64) * (0.34 + 0.3 * exp(-pow((p.y + 0.4) / 1.5, 2.0)));
  // сама лампа за верхнім краєм пересвічує фарбу
  vec3 hot = vec3(1.25, 1.3, 1.12) * exp(-p.x * p.x / 3.4 - down * 1.0) * 2.5;
  return (cool + warm + hot) * smoothstep(1.2, 8.5, p.z) * lampTint();
}
vec3 blastLight(vec3 p) {
  vec3 d = p - vec3(uBlast.x, H + 0.5, SZ + 0.1);
  return vec3(1.0, 0.2, 0.04) * uBlast.y * 1.5 / (0.6 + dot(d, d) * 0.55);
}
// нерівність фарби й картону: крупні плями та дрібне зерно
float grit(vec2 p) { return 0.80 + 0.24 * texture2D(tNoise, p * 0.21).r + 0.14 * texture2D(tNoise, p * 0.9).g; }
vec4 sprite(vec2 q, vec4 cell) {
  vec2 in01 = step(vec2(0.0), q) * step(q, vec2(1.0));
  return texture2D(tSpr, cell.xy + clamp(q, 0.01, 0.99) * cell.zw) * in01.x * in01.y;
}
void over(inout vec3 col, vec4 s, vec3 light) { col = col * (1.0 - s.a) + s.rgb * light; }

// усе, крім моря; tMax — відстань до води вздовж променя
vec3 room(vec3 ro, vec3 rd, float tMax, vec3 base) {
  vec3 col = base;
  float t;
  vec3 p;
  if (tMax > 90.0) {
    float tb = (D - ro.z) / max(rd.z, 0.001);
    float sx = rd.x > 0.0 ? 1.0 : -1.0;
    float ts = (sx * W - ro.x) / (abs(rd.x) < 0.0001 ? 0.0001 * sx : rd.x);
    float tc = rd.y > 0.0001 ? (TOP - ro.y) / rd.y : 1000.0;
    vec3 pb = ro + rd * tb, ps = ro + rd * ts;
    vec3 cb = texture2D(tWall, vec2(pb.x / (2.0 * W) + 0.5, (TOP - pb.y) / (TOP - H))).rgb * stage(pb) * grit(pb.xy);
    vec3 cs = texture2D(tSide, vec2(clamp(ps.z / D, 0.0, 1.0), (TOP - ps.y) / (TOP - H))).rgb * stage(ps) * 0.8 * grit(ps.zy);
    // темний стик стін
    cb *= 1.0 - 0.45 * smoothstep(W - 0.35, W, abs(pb.x));
    cb += blastLight(pb) * 0.05; cs += blastLight(ps) * (0.6 + 1.1 * texture2D(tNoise, ps.zy * 0.13).r);
    bool side = ts < tb;
    col = side ? cs : cb;
    if (tc < min(tb, ts)) {
      vec3 pc = ro + rd * tc;
      col = vec3(0.012, 0.016, 0.016) + vec3(0.06, 0.09, 0.085) * uLamp * smoothstep(8.4, 10.0, pc.z);
    }
    // табло «ГРА» світиться на заднику
    if (!side) {
      vec2 q = vec2((pb.x + 0.75) / 1.5, (1.72 - pb.y) / 0.375);
      vec4 s = sprite(q, vec4(0.0, 0.75 + 0.125 * uBonus, 0.5, 0.125));
      vec2 h = (pb.xy - vec2(0.0, 1.53)) / vec2(0.62, 0.3);
      col += (s.rgb * vec3(2.2, 1.95, 1.3) + vec3(0.32, 0.24, 0.1) * exp(-dot(h, h))) * uSign;
    }
  }
  // вогонь спалахує за кораблем
  t = (SZ + 0.12 - ro.z) / rd.z;
  if (t > 0.0 && t < tMax && uBlast.y > 0.001) {
    p = ro + rd * t;
    vec2 c = p.xy - vec2(uBlast.x, H + 0.1);
    // язик полум'я: розпечена крапля, навколо — розмиті зубці й червоний ореол
    vec2 q = vec2(c.x, 0.0 - c.y) / (1.7 * uBlast.z) + vec2(0.5, 0.86);
    vec3 star = vec3(0.0);
    star += sprite(q + vec2(0.022, 0.0), vec4(0.5, 0.75, 0.25, 0.25)).rgb + sprite(q - vec2(0.022, 0.0), vec4(0.5, 0.75, 0.25, 0.25)).rgb;
    star += sprite(q + vec2(0.0, 0.028), vec4(0.5, 0.75, 0.25, 0.25)).rgb + sprite(q - vec2(0.0, 0.028), vec4(0.5, 0.75, 0.25, 0.25)).rgb;
    vec2 e = vec2(c.x / (0.40 - 0.13 * clamp(c.y, 0.0, 1.5)), (c.y - 0.28) / 0.52) / uBlast.z;
    float drop = exp(-dot(e, e));
    col += (star * 0.24 + vec3(2.6, 1.25, 0.30) * drop + vec3(1.0, 0.13, 0.02) * exp(-dot(c, c) * 0.9) * 1.1) * uBlast.y;
  }
  t = (SZ - ro.z) / rd.z;
  if (t > 0.0 && t < tMax) {
    p = ro + rd * t;
    vec3 l = stage(vec3(p.x, p.y, 8.8)) * 0.6 + 0.004;
    for (int i = 0; i < ${MAX_SHIPS}; i++) {
      vec4 s = uShip[i];
      vec2 q = vec2((p.x - s.x) * s.z / ${f1(SHIP_W)} + 0.5, 0.875 - (p.y - H) / ${f1(SHIP_W / 2)});
      over(col, sprite(q, vec4(s.y * 0.25, 0.0, 0.25, 0.125)) * s.w, l);
      vec2 m = (p.xy - vec2(s.x + 0.06 * s.z, H + 0.52)) / 0.022;
      col += vec3(0.6, 0.75, 0.8) * exp(-dot(m, m)) * s.w * (1.0 - uLamp) * uSign;
    }
  }
  t = (8.8 - ro.z) / rd.z;
  if (t > 0.0 && t < tMax) {
    p = ro + rd * t;
    float ax = abs(p.x);
    over(col, sprite(vec2((ax - 2.75) / 1.5, 1.0 - (p.y - H) / 1.35), vec4(0.5, 0.25, 0.5, 0.5)), stage(p) * 0.6 + blastLight(p) * 0.12);
  }
  t = (7.7 - ro.z) / rd.z;
  if (t > 0.0 && t < tMax) {
    p = ro + rd * t;
    float ax = p.x < 0.0 ? -p.x : p.x + 0.12;
    over(col, sprite(vec2(1.0 - (ax - 2.75) / 1.9, 1.0 - (p.y - H) / 2.2), vec4(0.0, 0.25, 0.5, 0.5)), stage(p) * vec3(1.2, 0.95, 0.78) * grit(p.xy * 1.7) + blastLight(p) * 0.3);
  }
  return col;
}

vec3 sea(vec3 p, vec3 rd) {
  float far = clamp((p.z - 2.0) / 8.0, 0.0, 1.0);
  vec2 n1 = texture2D(tNoise, vec2(p.x * 0.10 + uT * 0.012, p.z * 0.33 - uT * 0.02)).rg - 0.5;
  vec2 n2 = texture2D(tNoise, vec2(p.x * 0.23 - uT * 0.017, p.z * 0.71 + uT * 0.013)).rg - 0.5;
  vec2 n = n1 + n2 * 0.6;
  // смуги хвиль повільно ходять туди-сюди, сусідні — назустріч
  float sway = sin(uT * 0.55 + p.z * 2.4) * 0.10 + sin(uT * 0.31 - p.z * 1.1) * 0.14;
  vec2 uv = vec2((p.x + sway) / 9.0 + 0.5 + n.x * 0.012, 1.0 - far + n.y * 0.02 + sin(uT * 0.8 + p.x * 1.3) * 0.0025);
  vec3 paint = texture2D(tSea, uv).rgb;
  paint = mix(vec3(dot(paint, vec3(0.33))) * vec3(0.55, 0.8, 0.78), paint, 0.75);
  vec3 lit = stage(vec3(p.x, -0.5, p.z + 1.2));
  vec3 col = pow(paint, vec3(1.4)) * lit * 2.6;
  // скло: відбиття задника, скель і вогню, розмите брижами
  float fres = mix(0.12, 0.34, pow(1.0 - clamp(-rd.y * 2.6, 0.0, 1.0), 2.0));
  vec3 r1 = reflect(rd, normalize(vec3(n.x * 0.10, 1.0, n.y * 0.16)));
  vec3 r2 = reflect(rd, normalize(vec3(-n.y * 0.12, 1.0, n.x * 0.24 + 0.02)));
  r1.y = abs(r1.y); r2.y = abs(r2.y);
  vec3 refl = 0.5 * (room(p, r1, 100.0, vec3(0.0)) + room(p, r2, 100.0, vec3(0.0)));
  col = col * (1.0 - fres * 0.5) + refl * fres;
  // відблиск вогню на воді розірваний брижами на рядки
  float fx = (p.x - uBlast.x + n.x * 0.25) / (0.24 + 0.05 * (SZ - p.z));
  float rows = smoothstep(0.25, 0.75, 0.5 + 0.5 * sin(260.0 / p.z + n.y * 5.0));
  col += vec3(1.5, 0.30, 0.05) * uBlast.y * exp(-fx * fx - max(0.0, SZ - p.z) * 0.62) * rows;
  // коли лампи гаснуть, на хвилях лишається бліда пляма від табла
  vec2 m = (p.xz - vec2(-0.5, 5.6) + n * 1.6) / vec2(1.9, 0.95);
  col += vec3(0.30, 0.44, 0.46) * smoothstep(1.0, 0.55, dot(m, m)) * (0.12 + 0.9 * paint.g) * 0.75 * (1.0 - uLamp) * uSign;
  // плями ламп на близькому склі
  vec2 a = (p.xz - vec2(-1.0, 4.0)) / vec2(0.55, 0.8), b = (p.xz - vec2(0.7, 4.3)) / vec2(0.5, 0.7);
  col += (vec3(0.55, 0.32, 0.24) * exp(-dot(a, a)) + vec3(0.2, 0.42, 0.2) * exp(-dot(b, b))) * lampTint() * (0.34 + n.x * 0.6);
  // ближче до гравця хвилі закінчуються, далі — темне поліроване скло
  float lip = p.z - 4.15 - n.x * 0.5 - 0.12 * sin(p.x * 1.7);
  float glass = 1.0 - smoothstep(-0.03, 0.03, lip);
  vec3 slab = vec3(0.045, 0.075, 0.10) * (0.35 + 0.65 * uLamp) + refl * 0.30 + (vec3(0.55, 0.36, 0.26) * exp(-dot(a, a)) + vec3(0.35, 0.46, 0.28) * exp(-dot(b, b))) * lampTint() * 0.7;
  col = mix(col, slab, glass);
  col += vec3(0.30, 0.40, 0.40) * exp(-lip * lip / 0.0012) * lampTint() * 0.6;
  col *= mix(0.45, 1.0, smoothstep(2.4, 4.6, p.z));
  col += vec3(0.006, 0.010, 0.014) * (0.5 + 2.0 * paint.g);
  // торпеда: видовжений вогник під склом і слід, що тане
  if (uTorp.z > 0.001) {
    vec2 dir = normalize(vec2(uTorp.w, 1.0));
    vec2 d = p.xz - uTorp.xy + n * 0.05;
    float along = dot(d, dir), across = dot(d, vec2(dir.y, -dir.x));
    float wd = 0.022 + 0.0065 * uTorp.y;
    float ln = 0.10 + 0.035 * uTorp.y;
    float core = exp(-pow(across / wd, 2.0) - pow(along / ln, 2.0));
    float halo = exp(-pow(across / (wd * 5.0), 2.0) - pow(along / (ln * 3.2), 2.0));
    float wake = along < 0.0 ? exp(along * 0.9) * exp(-pow(across / (wd * (1.4 - along * 0.35)), 2.0)) : 0.0;
    float br = 0.7 + 0.6 * n2.x + 0.3 * sin(along * 24.0 + uT * 9.0);
    col += (vec3(1.6, 1.8, 1.25) * core + vec3(0.32, 0.62, 0.36) * halo * 0.55 + vec3(0.5, 0.72, 0.62) * wake * 0.42 * br) * uTorp.z;
  }
  return col;
}

void main() {
  vec2 v = (gl_FragCoord.xy * 2.0 - uRes) / uRes.x;
  float hh = uRes.y / uRes.x;
  // окуляр: прямокутник із великим заокругленням і м'яким темним краєм
  float rad = hh * 0.78;
  vec2 q = abs(v) - vec2(1.0, hh) + rad + 0.012;
  float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - rad;
  float mask = 1.0 - smoothstep(-0.006, 0.004, edge);
  if (mask <= 0.0) { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }

  float cy = cos(uYaw), sy = sin(uYaw);
  vec3 ro = vec3(sy, 0.0, cy) * ${f1(BOX.headR)};
  vec3 d = normalize(vec3(v / ${f1(BOX.focal)}, 1.0));
  vec3 rd = vec3(d.x * cy + d.z * sy, d.y, d.z * cy - d.x * sy);

  float ts = 100.0;
  vec3 col = vec3(0.0);
  if (rd.y < 0.0) {
    float t = H / rd.y;
    vec3 p = ro + rd * t;
    if (p.z < D && abs(p.x) < W) { ts = min(t, 89.0); col = sea(p, rd); }
  }
  col = room(ro, rd, ts, col);

  // промені ламп у запиленому повітрі
  float beam = exp(-pow((v.x + uYaw * 1.6 + 0.34) * 3.2, 2.0)) + exp(-pow((v.x + uYaw * 1.6 - 0.34) * 3.2, 2.0));
  col += vec3(0.05, 0.10, 0.095) * beam * smoothstep(-0.15, hh, v.y) * uLamp;
  // ореол вогню та його червоне відбиття у верхньому склі
  vec2 bl = vec2(uBlast.x, SZ) - ro.xz;
  float bx = 1.62 * (bl.x * cy - bl.y * sy) / (bl.x * sy + bl.y * cy);
  vec2 bd = v - vec2(bx, -0.12);
  vec2 bt = (v - vec2(bx, hh - 0.015)) / vec2(0.045, 0.05);
  col += (vec3(0.9, 0.12, 0.02) * exp(-dot(bd, bd) * 14.0) * 0.32 + vec3(1.1, 0.12, 0.03) * exp(-dot(bt, bt)) * 0.8) * uBlast.y;
  // світло лампи заливає об'єктив
  float hx = v.x + 1.62 * tan(uYaw);
  col += vec3(0.75, 0.85, 0.78) * exp(-hx * hx * 5.0 - (hh - v.y) * 4.6) * 0.8 * uLamp;
  col += vec3(0.004, 0.008, 0.016) * (1.0 - uLamp);

  col *= 1.0 - 0.72 * smoothstep(-0.34, 0.0, edge);
  col *= 1.22;
  col = col * (1.0 + col * 0.12) / (1.0 + col * 0.42);
  col = pow(max(col, 0.0), vec3(0.88));
  float grain = texture2D(tNoise, gl_FragCoord.xy / 256.0 + fract(uT * vec2(7.13, 3.71))).b - 0.5;
  col += grain * 0.022;
  gl_FragColor = vec4(col * mask, 1.0);
}`;

export const createScene = (canvas, labels) => {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  let u = null;
  let textures = null;

  const shader = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const upload = (unit, cv, mip) => {
    const tex = textures[unit] || (textures[unit] = gl.createTexture());
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    const wrap = mip ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
  };
  const setup = () => {
    textures = [];
    const prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    u = {};
    ["uRes", "uT", "uYaw", "uLamp", "uSign", "uBonus", "uShip", "uBlast", "uTorp", "tWall", "tSide", "tSea", "tSpr", "tNoise"].forEach((n) => { u[n] = gl.getUniformLocation(prog, n); });
    const art = paintAll(labels);
    ["tWall", "tSide", "tSea", "tSpr", "tNoise"].forEach((n, i) => { upload(i, art[n], n === "tSea" || n === "tNoise"); gl.uniform1i(u[n], i); });
  };
  const onLost = (e) => { e.preventDefault(); u = null; };
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", setup);
  setup();

  const ships = new Float32Array(MAX_SHIPS * 4);
  return {
    // s: { t, yaw, lamp, sign, bonus, ships:[{x,type,dir}], blast:{x,power,size}, torp:{x,z,glow,slope} }
    render: (s) => {
      if (!u) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      ships.fill(0);
      s.ships.slice(0, MAX_SHIPS).forEach((o, i) => ships.set([o.x, o.type, o.dir, 1], i * 4));
      gl.uniform2f(u.uRes, canvas.width, canvas.height);
      gl.uniform1f(u.uT, s.t % 3600); gl.uniform1f(u.uYaw, s.yaw); gl.uniform1f(u.uLamp, s.lamp); gl.uniform1f(u.uSign, s.sign); gl.uniform1f(u.uBonus, s.bonus ? 1 : 0);
      gl.uniform4fv(u.uShip, ships);
      gl.uniform3f(u.uBlast, s.blast.x, s.blast.power, s.blast.size);
      gl.uniform4f(u.uTorp, s.torp.x, s.torp.z, s.torp.glow, s.torp.slope);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    // шрифт табло міг довантажитися пізніше
    relabel: (next) => { labels = next; if (u) upload(3, paintAll(labels).tSpr, false); },
    destroy: () => {
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", setup);
    },
  };
};
