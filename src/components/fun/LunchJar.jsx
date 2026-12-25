import { useEffect, useRef } from "react";
import {
  AmbientLight, BackSide, BoxGeometry, BufferGeometry, CanvasTexture, CircleGeometry, Color, CylinderGeometry, DirectionalLight, DoubleSide, Float32BufferAttribute, FrontSide, Group,
  InstancedMesh, LatheGeometry, MathUtils, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  PerspectiveCamera, PMREMGenerator, PlaneGeometry, Quaternion, Raycaster, RepeatWrapping, Scene, ShaderMaterial, SRGBColorSpace, TorusGeometry, Vector2, Vector3, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// Об'ємний судок для сторінки #/obid. Крутиться мишкою, пальцем і стрілками.
// Поки напис не вгадано, літери розмиті, а написом до глядача судок не повертається.

// напис «Мій обід»: контури шрифту Marck Script (OFL), поле 480 × 390
const LETTERS = "M179 171 177 178Q172 178 169 178Q157 178 150 168Q142 158 142 142Q142 132 147 105Q151 78 157 55Q158 50 158 48Q158 47 157 47Q156 47 148 62Q141 77 130 98Q120 120 118 123Q117 126 116 128Q115 130 112 135Q110 140 107 144Q101 154 97 154Q94 154 91 152Q88 151 87 149Q85 146 85 128Q85 91 91 57Q93 46 93 45Q93 43 91 43Q88 43 81 63L75 80Q62 116 49 136Q36 156 19 165L14 154Q33 139 44 124Q54 109 67 76L74 58Q81 39 86 30Q91 22 97 22Q108 22 108 35Q108 36 104 76Q100 115 100 128Q100 131 102 132Q103 132 104 130Q120 103 135 71Q137 67 141 57Q145 47 150 40Q154 32 156 30Q158 29 163 29Q168 29 171 32Q175 36 175 40Q175 45 173 51Q158 128 158 142Q158 157 163 163Q167 168 179 171ZM218 65Q207 65 207 56Q207 51 209 48Q212 44 217 44Q221 44 224 47Q227 50 227 54Q227 58 224 62Q222 65 218 65ZM215 124 219 128Q214 137 206 143Q199 150 192 150Q181 150 181 134Q181 115 197 84Q201 77 201 76L210 81Q206 88 199 105Q193 122 193 126Q193 131 195 133Q197 135 200 135Q206 135 215 124ZM310 127 314 130Q311 138 304 144Q296 150 290 150Q285 150 281 146Q278 142 278 135Q278 129 280 118Q271 133 260 141Q249 150 242 150Q230 150 230 136Q230 123 240 100Q249 78 253 74L263 79Q254 92 250 105Q246 117 246 122Q246 126 249 129Q251 131 255 131Q263 131 275 116Q287 102 299 73L309 77Q309 79 300 100Q292 122 292 126Q292 131 293 133Q295 135 297 135Q299 135 300 135Q301 135 302 134Q303 133 304 133Q305 133 306 132L307 130Q308 130 309 128Q310 127 310 127ZM299 50 305 54Q301 60 294 65Q288 69 282 69Q276 69 269 65Q262 60 258 55L264 50Q275 60 281 60Q291 60 299 50ZM191 233Q196 241 196 252Q196 268 185 280Q174 293 159 293Q147 293 140 286Q134 280 134 268Q134 249 149 234Q164 219 182 219Q185 219 187 219L187 226Q171 226 161 235Q150 244 150 258Q150 267 154 272Q159 278 167 278Q175 278 180 270Q184 263 184 254Q184 244 181 236ZM266 160 264 168Q257 167 249 167Q232 167 232 182Q232 186 242 205Q253 225 255 229Q256 233 258 240Q259 246 259 249Q259 267 248 280Q237 292 221 292Q210 292 203 286Q197 279 197 266Q197 253 205 241Q213 229 226 222L228 230Q213 240 213 257Q213 266 217 271Q221 277 229 277Q236 277 242 270Q247 263 247 253Q247 243 244 237Q242 231 234 219Q216 186 216 180Q216 169 224 163Q232 158 246 158Q261 157 266 160ZM305 207Q294 207 294 198Q294 193 296 190Q299 186 304 186Q308 186 311 189Q314 192 314 196Q314 200 311 204Q309 207 305 207ZM302 266 306 270Q301 279 293 285Q286 292 279 292Q268 292 268 276Q268 257 284 226Q288 219 288 218L297 223Q293 230 286 247Q280 264 280 268Q280 273 282 275Q284 277 287 277Q293 277 302 266ZM402 285 402 290Q400 291 384 297Q378 335 365 352Q353 369 335 369Q326 369 321 364Q316 358 316 350Q316 332 332 318Q348 303 374 294Q377 281 385 256Q372 277 361 284Q350 291 341 291Q332 291 328 286Q323 281 323 273Q323 260 334 246Q345 233 362 224Q379 215 394 215L396 222Q374 225 358 238Q342 251 342 263Q342 269 345 272Q348 275 353 275Q360 275 374 261Q387 247 393 236L400 241Q389 270 385 290ZM373 300Q356 308 344 319Q333 330 333 340Q333 344 336 347Q339 350 343 350Q351 350 359 339Q368 327 373 300Z";
const LABEL = { w: 480, h: 390 };

const BACK = Math.PI; // напис за судком
const BLURRED = 0.8; // непрозорість розмитого напису
const LIMIT = 1.05; // наскільки можна відвернути судок від BACK до відгадки
const OPEN_MS = 2600;
const TILT = { min: -0.25, max: 0.6 };

const radiusAt = (y) => 0.8 + (y / 1.6) * 0.17; // корпус трохи ширшає догори

// поле навколо літер, щоб розмиття плавно зійшло нанівець, а не обрізалося краєм
const PAD = 60;
const FIELD = { w: LABEL.w + PAD * 2, h: LABEL.h + PAD * 2 };

// три проходи усереднення майже не відрізняються від гаусового розмиття; ctx.filter не працює в Safari
const blurAlpha = (ctx, w, h, radius) => {
  const image = ctx.getImageData(0, 0, w, h);
  let from = Float32Array.from({ length: w * h }, (_, i) => image.data[i * 4 + 3]);
  let to = new Float32Array(w * h);
  const pass = (lines, length, step, stride) => {
    for (let line = 0; line < lines; line += 1) {
      const at = (i) => line * stride + i * step;
      let sum = 0;
      for (let i = 0; i <= radius; i += 1) sum += from[at(i)];
      for (let i = 0; i < length; i += 1) {
        to[at(i)] = sum / (radius * 2 + 1);
        if (i + radius + 1 < length) sum += from[at(i + radius + 1)];
        if (i - radius >= 0) sum -= from[at(i - radius)];
      }
    }
    [from, to] = [to, from];
  };
  for (let n = 0; n < 3; n += 1) { pass(h, w, 1, w); pass(w, h, w, 1); }
  for (let i = 0; i < w * h; i += 1) image.data[i * 4 + 3] = Math.min(255, from[i] * 1.25);
  ctx.putImageData(image, 0, 0);
};

const labelTexture = (blur) => {
  const scale = blur ? 0.8 : 3;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(FIELD.w * scale);
  canvas.height = Math.round(FIELD.h * scale);
  const ctx = canvas.getContext("2d", { willReadFrequently: blur });
  const path = new Path2D(LETTERS);
  ctx.scale(scale, scale);
  ctx.translate(PAD, PAD);
  ctx.lineJoin = "round";
  ctx.lineWidth = 6;
  ctx.stroke(path);
  ctx.fill(path);
  if (blur) blurAlpha(ctx, canvas.width, canvas.height, 9);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 16;
  return texture;
};

// прозорий пластик: краї щільніші за середину
const plasticMaterial = (side) => new ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side,
  vertexShader: `
    varying vec3 vN; varying vec3 vV;
    void main() {
      vec4 p = modelViewMatrix * vec4(position, 1.0);
      vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz);
      gl_Position = projectionMatrix * p;
    }`,
  fragmentShader: `
    varying vec3 vN; varying vec3 vV;
    void main() {
      float edge = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.4);
      gl_FragColor = vec4(mix(vec3(0.93, 0.97, 0.98), vec3(0.27, 0.37, 0.4), edge), 0.04 + 0.9 * edge);
      #include <colorspace_fragment>
    }`,
});

// лише відблиски: чорна поверхня, непрозора тільки там, де щось відбивається
const glossMaterial = (strength = 0.85) => {
  const material = new MeshPhysicalMaterial({ color: "#000000", roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 2.2, transparent: true, depthWrite: false });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace("#include <opaque_fragment>", `
      float shine = clamp(max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)), 0.0, 1.0);
      outgoingLight /= max(shine, 0.001);
      diffuseColor.a = shine * ${strength.toFixed(2)};
      #include <opaque_fragment>`);
  };
  return material;
};

// бульйон збоку: що товщий шар на шляху погляду, то густіший колір
const brothMaterial = () => new ShaderMaterial({
  transparent: true,
  depthWrite: false,
  vertexShader: `
    varying vec3 vN; varying vec3 vV; varying float vY;
    void main() {
      vec4 p = modelViewMatrix * vec4(position, 1.0);
      vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); vY = position.y;
      gl_Position = projectionMatrix * p;
    }`,
  fragmentShader: `
    varying vec3 vN; varying vec3 vV; varying float vY;
    void main() {
      float depth = abs(dot(normalize(vN), normalize(vV)));
      float a = 1.0 - exp(-1.25 * depth);
      vec3 c = mix(vec3(0.93, 0.66, 0.14), vec3(0.8, 0.46, 0.03), depth * (1.0 - vY * 0.6));
      gl_FragColor = vec4(c, 0.14 + a * 0.68);
      #include <colorspace_fragment>
    }`,
});

const bump = (x, center, width) => Math.exp(-(((x - center) / width) ** 2));

// куряча ніжка: м'ясо зі шкіркою, що звужується до кісточки з роздвоєною головкою
const LEG = 1.5; // довжина
const MEAT = 0.74; // де закінчується м'ясо (частка довжини)
const legGeometry = () => {
  const ALONG = 150;
  const AROUND = 72;
  const position = [];
  const color = [];
  const uv = [];
  const index = [];
  const flesh = new Color("#dd8b76");
  const rosy = new Color("#c65f55");
  const fat = new Color("#eebb92");
  const bone = new Color("#f6ead4");
  const tint = new Color();
  for (let i = 0; i <= ALONG; i += 1) {
    // точки згущуються до кінців, де форма складніша
    const u = 0.5 - 0.5 * Math.cos((i / ALONG) * Math.PI);
    const m = Math.min(1, u / MEAT);
    // груша: округлий товстий кінець, далі плавне звуження до щиколотки
    const meat = 0.3 * Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, m / 0.36)) ** 2)) * (1 - 0.74 * MathUtils.smoothstep(m, 0.3, 0.97));
    const edge = MathUtils.smoothstep(u, MEAT - 0.012, MEAT + 0.012); // край шкірки
    const knob = bump(u, 0.94, 0.05);
    const cap = Math.sqrt(Math.max(0, 1 - (Math.max(0, u - 0.94) / 0.06) ** 2));
    for (let j = 0; j <= AROUND; j += 1) {
      const a = (j / AROUND) * Math.PI * 2;
      // м'яз з одного боку повніший, шкірка трохи зморщена біля краю
      const muscle = 1 + 0.13 * Math.cos(a - 0.6) * bump(m, 0.42, 0.3) + 0.05 * Math.sin(a * 2 + m * 4);
      const folds = 0.006 * Math.sin(m * 46 + Math.sin(a * 2) * 2.2) * MathUtils.smoothstep(m, 0.55, 0.95) + 0.005 * Math.sin(a * 5 + m * 9);
      const boneR = (0.052 + 0.075 * knob * (1 + 0.42 * Math.cos(a * 2))) * cap;
      const rr = MathUtils.lerp(Math.max(0, meat * muscle + folds * Math.min(1, m * 8)), boneR, edge);
      const notch = 0.045 * knob * Math.cos(a * 2) * (1 - 0.4 * cap);
      position.push(rr * Math.cos(a) + 0.09 * Math.sin(u * Math.PI), (u - 0.5) * LEG + notch, rr * Math.sin(a));
      const patch = 0.5 + 0.5 * Math.sin(a * 2 + m * 5 + 1.3 * Math.sin(m * 11 + a));
      tint.copy(flesh).lerp(fat, 0.55 * patch).lerp(rosy, 0.6 * bump(m, 0.86, 0.17) + 0.25 * (1 - patch));
      tint.lerp(bone, edge).lerp(rosy, 0.45 * bump(u, MEAT + 0.02, 0.018));
      color.push(tint.r, tint.g, tint.b);
      uv.push((j / AROUND) * 3, u * 3);
      if (i < ALONG && j < AROUND) {
        const n = i * (AROUND + 1) + j;
        index.push(n, n + AROUND + 1, n + 1, n + 1, n + AROUND + 1, n + AROUND + 2);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(position, 3));
  geometry.setAttribute("color", new Float32BufferAttribute(color, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
};

// пухирці на курячій шкірці
const skinTexture = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#777";
  ctx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 16; row += 1) {
    for (let col = 0; col < 16; col += 1) {
      const x = col * 16 + (row % 2) * 8 + 3 * Math.sin(row * 5 + col * 3) + 4;
      const y = row * 16 + 3 * Math.cos(row * 2 + col * 7) + 8;
      const spot = ctx.createRadialGradient(x, y, 0, x, y, 5);
      spot.addColorStop(0, "#fff");
      spot.addColorStop(1, "rgba(119, 119, 119, 0)");
      ctx.fillStyle = spot;
      ctx.fillRect(x - 6, y - 6, 12, 12);
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  return texture;
};

const profile = (points) => points.map(([r, y]) => new Vector2(r, y));

// гілочка кропу або листок петрушки: малюнок на прозорому тлі
const herbTexture = (kind) => {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.lineCap = "round";
  if (kind === "dill") {
    const line = (x1, y1, x2, y2, width, color) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };
    line(64, 122, 64, 14, 4, "#4c8a24");
    for (let i = 0; i < 8; i += 1) {
      const y = 104 - i * 12;
      const reach = 44 - i * 4.4;
      [-1, 1].forEach((dir) => {
        const x = 64 + dir * reach;
        line(64, y, x, y - reach * 0.62, 3, "#5d9c2c");
        [0.35, 0.6, 0.85].forEach((k) => {
          const bx = 64 + dir * reach * k;
          const by = y - reach * 0.62 * k;
          line(bx, by, bx + dir * 9, by + 3, 2.4, "#3f7f1f");
          line(bx, by, bx + dir * 2, by - 11, 2.4, "#76b43a");
        });
      });
    }
  } else {
    [[64, 34, 25], [36, 58, 22], [92, 58, 22], [48, 80, 17], [80, 80, 17]].forEach(([x, y, size], i) => {
      ctx.fillStyle = i % 2 ? "#3f8422" : "#54992c";
      ctx.beginPath();
      for (let k = 0; k <= 36; k += 1) {
        const a = (k / 36) * Math.PI * 2;
        const reach = size * (1 + 0.2 * Math.cos(a * 7));
        ctx.lineTo(x + Math.cos(a) * reach, y + Math.sin(a) * reach);
      }
      ctx.fill();
    });
    ctx.strokeStyle = "#86bf4c";
    ctx.lineWidth = 2.5;
    [[64, 18], [24, 52], [104, 52]].forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(64, 120); ctx.lineTo(64, 84); ctx.lineTo(x, y); ctx.stroke(); });
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
};

const buildJar = () => {
  const jar = new Group();
  const lid = new Group();
  const add = (parent, geometry, material, order = 0) => {
    const mesh = new Mesh(geometry, material);
    mesh.renderOrder = order;
    parent.add(mesh);
    return mesh;
  };

  // бульйон до половини судка
  const LEVEL = 0.63;
  const inside = (y) => radiusAt(y) - 0.03;
  add(jar, new LatheGeometry(profile([[0, 0.035], [0.7, 0.035], [0.77, 0.08], [inside(LEVEL), LEVEL]]), 96), brothMaterial(), 3);
  const disc = new CircleGeometry(inside(LEVEL), 96);
  [[new MeshBasicMaterial({ color: "#e8a11c", transparent: true, opacity: 0.56, depthWrite: false }), 4], [glossMaterial(0.35), 5]].forEach(([material, order]) => {
    const surface = add(jar, disc, material, order);
    surface.rotation.x = -Math.PI / 2;
    surface.position.y = LEVEL;
  });

  // ніжка лежить ближче до задньої стінки, щоб не затуляти напис
  const leg = add(jar, legGeometry(), new MeshPhysicalMaterial({
    vertexColors: true, bumpMap: skinTexture(), bumpScale: 2.6, roughness: 0.46, clearcoat: 0.7, clearcoatRoughness: 0.22, side: DoubleSide,
  }));
  leg.position.set(-0.04, 0.5, -0.24);
  leg.rotation.set(0, 0.12, 1.2, "YXZ");

  // все дрібне на поверхні: однакові шматочки малюються одним викликом, щоб обертання було плавним
  const flat = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2);
  const upward = new Vector3(0, 1, 0);
  const ray = new Raycaster();
  leg.updateMatrixWorld();
  const scatter = (geometry, material, count, seed, size, onLeg = true) => {
    const mesh = new InstancedMesh(geometry, material, count);
    mesh.renderOrder = 5;
    for (let i = 0; i < count; i += 1) {
      // «золотий кут» розкладає рівномірно, але без видимого порядку
      const a = i * 2.39996 + seed;
      const far = inside(LEVEL) * 0.92 * Math.sqrt((i + 0.5) / count);
      const at = new Vector3(Math.sin(a) * far, LEVEL + 0.004 + (i % 5) * 0.001, Math.cos(a) * far);
      const turn = new Quaternion().setFromAxisAngle(upward, i * 1.7 + seed);
      let scale = size * (0.7 + 0.6 * Math.abs(Math.sin(i * 7.3 + seed)));
      ray.set(new Vector3(at.x, 1.4, at.z), new Vector3(0, -1, 0));
      const hit = ray.intersectObject(leg)[0];
      if (hit && hit.point.y > LEVEL) {
        // шматочок лягає на ніжку, краплі жиру там не потрібні, а кісточка лишається чистою
        if (!onLeg || leg.worldToLocal(hit.point.clone()).y > (MEAT - 0.52) * LEG) scale = 0;
        const normal = hit.face.normal.clone().transformDirection(leg.matrixWorld);
        if (normal.y < 0) normal.negate();
        at.copy(hit.point).addScaledVector(normal, 0.006);
        turn.premultiply(new Quaternion().setFromUnitVectors(upward, normal));
      }
      mesh.setMatrixAt(i, new Matrix4().compose(at, turn, new Vector3(scale, scale, scale)));
    }
    jar.add(mesh);
  };
  const fat = new MeshPhysicalMaterial({ color: "#ffcf4a", emissive: "#5a3600", roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.55, depthWrite: false });
  scatter(new LatheGeometry(profile([[1, 0], [0.9, 0.1], [0.6, 0.17], [0, 0.18]]), 24), fat, 34, 0, 0.055, false);
  const lying = (geometry) => geometry.applyQuaternion(flat);
  const herb = (kind) => new MeshStandardMaterial({ map: herbTexture(kind), alphaTest: 0.35, roughness: 0.55, side: DoubleSide });
  scatter(lying(new PlaneGeometry(1, 1)), herb("dill"), 13, 0.8, 0.25);
  scatter(lying(new PlaneGeometry(1, 1)), herb("parsley"), 11, 2.1, 0.15);
  const onion = new MeshStandardMaterial({ color: "#7fbd3f", roughness: 0.35 });
  scatter(lying(new TorusGeometry(1, 0.3, 8, 20)), onion, 13, 4.4, 0.036);
  scatter(new BoxGeometry(1, 0.2, 0.35), new MeshStandardMaterial({ color: "#4a8a24", roughness: 0.6 }), 46, 1.4, 0.032);

  // легка матовість пластику, щоб напис було видно й на темному тлі
  const wall = profile([[0, 0.02], [0.72, 0.02], [0.79, 0.07], [radiusAt(1.62) - 0.02, 1.62]]);
  const fog = new MeshBasicMaterial({ color: "#f1f7f7", transparent: true, opacity: 0.45, depthWrite: false, side: BackSide });
  const inner = new LatheGeometry(wall, 72);
  add(jar, inner, fog, 1);

  const shell = new LatheGeometry(profile([[0, 0], [0.7, 0], [0.77, 0.02], [0.8, 0.07], [radiusAt(1.5), 1.5], [1.0, 1.51], [1.0, 1.55], [0.96, 1.56], [0.96, 1.7]]), 96);
  add(jar, shell, plasticMaterial(BackSide), 2);
  add(jar, shell, plasticMaterial(FrontSide), 7);
  add(jar, shell, glossMaterial(), 8);

  // напис на зовнішній стінці; ззаду його видно крізь судок віддзеркаленим
  const top = 1.27;
  const bottom = 0.29;
  const arc = ((top - bottom) * (FIELD.w / FIELD.h)) / radiusAt((top + bottom) / 2);
  const wrap = new CylinderGeometry(radiusAt(top) + 0.006, radiusAt(bottom) + 0.006, top - bottom, 48, 1, true, -arc / 2, arc);
  const ink = { map: labelTexture(true), transparent: true, depthWrite: false, opacity: BLURRED };
  // на дальній стінці літери за бульйоном (малюються до нього), на ближній перед ним
  const label = [[BackSide, 2], [FrontSide, 6]].map(([side, order]) => {
    const mesh = add(jar, wrap, new MeshBasicMaterial({ ...ink, side }), order);
    mesh.position.y = (top + bottom) / 2;
    return mesh.material;
  });

  // зелена гвинтова кришка: бортик, рубчики, заглиблення зверху
  const green = new MeshPhysicalMaterial({ color: "#12b82f", roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.25, side: DoubleSide });
  add(lid, new LatheGeometry(profile([[0, 0.2], [0.76, 0.2], [0.8, 0.21], [0.83, 0.26], [0.99, 0.265], [1.035, 0.25], [1.05, 0.21], [1.06, 0.02], [1.05, 0], [1.02, 0]]), 96), green);
  add(lid, new LatheGeometry(profile([[0.5, 0.2], [0.51, 0.215], [0.54, 0.215], [0.55, 0.2]]), 72), green);
  const COUNT = 72;
  const ribs = new InstancedMesh(new BoxGeometry(0.035, 0.15, 0.03), green, COUNT);
  const up = new Vector3(0, 1, 0);
  for (let i = 0; i < COUNT; i += 1) {
    const a = (i / COUNT) * Math.PI * 2;
    ribs.setMatrixAt(i, new Matrix4().compose(
      new Vector3(Math.sin(a) * 1.056, 0.115, Math.cos(a) * 1.056), new Quaternion().setFromAxisAngle(up, a), new Vector3(1, 1, 1),
    ));
  }
  lid.add(ribs);

  return { jar, lid, label };
};

const part = (t, from, to) => MathUtils.smootherstep(t, from, to);

const LunchJar = ({ open, shake, onKnock, onDodge, onReady, onFail, label }) => {
  const host = useRef(null);
  const api = useRef(null);
  const handlers = useRef({});
  handlers.current = { onKnock, onDodge, onReady, onFail };

  useEffect(() => {
    const canvas = host.current;
    let renderer;
    try {
      renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      handlers.current.onFail(); // немає WebGL: сторінка лишає картинку
      return undefined;
    }
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = new Scene();
    const pmrem = new PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.03);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.35;
    const sun = new DirectionalLight("#ffffff", 1.7);
    sun.position.set(-2.5, 5, 4);
    scene.add(sun, new AmbientLight("#ffffff", 0.5));

    const camera = new PerspectiveCamera(28.5, 1, 0.1, 30);
    camera.position.set(0, 2.75, 7);
    camera.lookAt(0, 1.08, 0);

    const { jar, lid, label: sign } = buildJar();
    const model = new Group();
    model.add(jar, lid);
    scene.add(model);

    const s = { yaw: BACK, tilt: 0, goal: null, open: false, openAt: 0, from: BACK, shakeAt: -1e4, start: performance.now(), drag: null, touched: false, target: null, spin: 0, last: 0, slow: 0, ratio: 0 };
    let frame = 0;

    const setOpenLook = (sharp) => {
      sign[0].map.dispose();
      const map = labelTexture(!sharp);
      sign.forEach((material) => { material.map = map; material.opacity = sharp ? 1 : BLURRED; });
    };

    let rest = 0;
    const best = () => MathUtils.clamp(window.devicePixelRatio || 1, 2, 2.5); // не менше 2, щоб краї були чіткі
    const setRatio = (ratio) => {
      s.ratio = ratio;
      renderer.setPixelRatio(ratio);
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    };

    const draw = (now) => {
      frame = 0;
      let busy = false;
      const gap = s.last ? now - s.last : 0;
      s.last = now;
      // слабкий пристрій: кілька повільних кадрів поспіль, тож малюємо меншу картинку, у спокої знову чітку
      s.slow = gap > 26 && gap < 400 ? s.slow + 1 : Math.max(0, s.slow - 1);
      if (s.slow > 5 && s.ratio > 1) { s.slow = 0; setRatio(Math.max(1, s.ratio - 0.5)); }
      const step = Math.min(3, gap ? gap / 16.7 : 1); // однакова швидкість на 60 і 120 Гц
      let yaw = s.yaw;
      let roll = 0;
      let k = 0;
      if (s.open) {
        k = calm ? 1 : Math.min(1, (now - s.openAt) / OPEN_MS);
        if (k < 1) {
          busy = true;
          s.yaw = MathUtils.lerp(s.from, -0.25, part(k, 0, 0.5));
          yaw = s.yaw;
        } else if (s.from !== null) {
          s.yaw = -0.25;
          yaw = s.yaw;
          s.from = null;
        }
        if (s.from === null) {
          if (s.target !== null) {
            // судок м'яко наздоганяє палець, а після відпускання ще трохи крутиться
            const was = s.yaw;
            s.yaw += (s.target - s.yaw) * (1 - 0.55 ** step);
            s.spin = (s.yaw - was) / step;
            if (Math.abs(s.target - s.yaw) > 0.0008) busy = true;
          } else if (Math.abs(s.spin) > 0.0008 && !calm) {
            s.yaw += s.spin * step;
            s.spin *= 0.95 ** step;
            busy = true;
          }
          yaw = s.yaw;
        }
        // напис стає чітким, коли він збоку й найменш помітний
        if (!s.sharp && k > 0.22) { s.sharp = true; setOpenLook(true); }
      } else {
        if (s.goal !== null) {
          s.yaw += (s.goal - s.yaw) * (1 - 0.86 ** step);
          if (Math.abs(s.goal - s.yaw) < 0.002) { s.yaw = s.goal; s.goal = null; } else busy = true;
          yaw = s.yaw;
        }
        // один раз легко похитується: видно, що судок об'ємний і крутиться
        const t = (now - s.start) / 2600;
        if (!calm && !s.touched && t < 1) { yaw += Math.sin(t * Math.PI * 2) * 0.4; busy = true; }
        const q = (now - s.shakeAt) / 500;
        if (!calm && q < 1) { roll = Math.sin(q * Math.PI * 5) * 0.06 * (1 - q); busy = true; }
      }
      const lift = part(k, 0.6, 1);
      lid.position.set(0.34 * lift, 1.52 + 0.5 * lift, -0.3 * lift);
      lid.rotation.set(0.12 * lift, yaw - part(k, 0.45, 0.75) * 5, -0.3 * lift, "ZXY");
      jar.rotation.y = yaw;
      model.rotation.set(s.tilt, 0, roll);
      renderer.render(scene, camera);
      if (busy) { request(); return; }
      s.last = 0;
      if (s.ratio < best() && !s.drag) { clearTimeout(rest); rest = setTimeout(() => { if (!frame && !s.drag) { setRatio(best()); request(); } }, 250); }
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(draw); };

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      if (!w || !h) return;
      setRatio(best());
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      request();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    // до відгадки далі за LIMIT судок пружинить і не пускає
    const turn = (yaw) => {
      s.touched = true;
      if (s.open) { s.target = yaw; request(); return false; }
      const off = yaw - BACK;
      const over = Math.abs(off) - LIMIT;
      s.yaw = over > 0 ? BACK + Math.sign(off) * (LIMIT + 0.15 * Math.tanh(over)) : yaw;
      request();
      return over > 0;
    };
    const settled = () => !s.open || s.from === null;

    const down = (e) => {
      if (!e.isPrimary || e.button > 0 || !settled()) return;
      canvas.setPointerCapture(e.pointerId);
      s.goal = null;
      s.target = null;
      s.spin = 0;
      s.drag = { x: e.clientX, y: e.clientY, yaw: s.yaw, tilt: s.tilt, moved: false, over: false };
    };
    const move = (e) => {
      if (!s.drag || !e.isPrimary) return;
      const dx = e.clientX - s.drag.x;
      const dy = e.clientY - s.drag.y;
      if (!s.drag.moved && Math.hypot(dx, dy) < 6) return;
      s.drag.moved = true;
      if (e.pointerType === "mouse") s.tilt = MathUtils.clamp(s.drag.tilt + dy * 0.005, TILT.min, TILT.max);
      s.drag.over = turn(s.drag.yaw + dx * 0.011);
    };
    const up = (e) => {
      if (!s.drag) return;
      const { moved, over } = s.drag;
      s.drag = null;
      s.target = null;
      request();
      if (over) { s.goal = BACK; handlers.current.onDodge(); request(); }
      if (!moved && e.type === "pointerup") handlers.current.onKnock();
    };
    const key = (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handlers.current.onKnock(); return; }
      const step = { ArrowLeft: -0.25, ArrowRight: 0.25 }[e.key];
      if (!step || !settled()) return;
      e.preventDefault();
      if (turn((s.target ?? s.yaw) + step)) { s.goal = BACK; handlers.current.onDodge(); }
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("keydown", key);

    api.current = {
      open() { s.open = true; s.sharp = false; s.from = s.yaw; s.openAt = performance.now(); s.goal = null; s.target = null; s.spin = 0; s.drag = null; request(); },
      close() { s.open = false; s.target = null; s.spin = 0; s.yaw = BACK; s.tilt = 0; s.drag = null; setOpenLook(false); request(); },
      shake() { s.shakeAt = performance.now(); request(); },
    };
    resize();
    handlers.current.onReady();

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(rest);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("keydown", key);
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.bumpMap?.dispose(); o.material?.dispose(); });
      room.dispose();
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
      api.current = null;
    };
  }, []);

  const wasOpen = useRef(false);
  useEffect(() => {
    if (open === wasOpen.current) return;
    wasOpen.current = open;
    if (open) api.current?.open();
    else api.current?.close();
  }, [open]);

  useEffect(() => { if (shake) api.current?.shake(); }, [shake]);

  return <canvas ref={host} className="lunch__canvas" tabIndex={0} role="button" aria-label={label} />;
};

export default LunchJar;
