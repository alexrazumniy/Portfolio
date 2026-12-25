import { useEffect, useRef } from "react";
import {
  AmbientLight, BackSide, BoxGeometry, CanvasTexture, CylinderGeometry, DirectionalLight, DoubleSide, FrontSide, Group,
  InstancedMesh, LatheGeometry, MathUtils, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  PerspectiveCamera, PMREMGenerator, Quaternion, Scene, ShaderMaterial, SphereGeometry, SRGBColorSpace, Vector2, Vector3, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// Об'ємний судок для сторінки #/obid. Крутиться мишкою, пальцем і стрілками.
// Поки напис не вгадано, судок запітнілий, літери розмиті, а написом до глядача він не повертається.

// напис «Мій обід»: контури шрифту Marck Script (OFL), поле 480 × 390
const LETTERS = "M179 171 177 178Q172 178 169 178Q157 178 150 168Q142 158 142 142Q142 132 147 105Q151 78 157 55Q158 50 158 48Q158 47 157 47Q156 47 148 62Q141 77 130 98Q120 120 118 123Q117 126 116 128Q115 130 112 135Q110 140 107 144Q101 154 97 154Q94 154 91 152Q88 151 87 149Q85 146 85 128Q85 91 91 57Q93 46 93 45Q93 43 91 43Q88 43 81 63L75 80Q62 116 49 136Q36 156 19 165L14 154Q33 139 44 124Q54 109 67 76L74 58Q81 39 86 30Q91 22 97 22Q108 22 108 35Q108 36 104 76Q100 115 100 128Q100 131 102 132Q103 132 104 130Q120 103 135 71Q137 67 141 57Q145 47 150 40Q154 32 156 30Q158 29 163 29Q168 29 171 32Q175 36 175 40Q175 45 173 51Q158 128 158 142Q158 157 163 163Q167 168 179 171ZM218 65Q207 65 207 56Q207 51 209 48Q212 44 217 44Q221 44 224 47Q227 50 227 54Q227 58 224 62Q222 65 218 65ZM215 124 219 128Q214 137 206 143Q199 150 192 150Q181 150 181 134Q181 115 197 84Q201 77 201 76L210 81Q206 88 199 105Q193 122 193 126Q193 131 195 133Q197 135 200 135Q206 135 215 124ZM310 127 314 130Q311 138 304 144Q296 150 290 150Q285 150 281 146Q278 142 278 135Q278 129 280 118Q271 133 260 141Q249 150 242 150Q230 150 230 136Q230 123 240 100Q249 78 253 74L263 79Q254 92 250 105Q246 117 246 122Q246 126 249 129Q251 131 255 131Q263 131 275 116Q287 102 299 73L309 77Q309 79 300 100Q292 122 292 126Q292 131 293 133Q295 135 297 135Q299 135 300 135Q301 135 302 134Q303 133 304 133Q305 133 306 132L307 130Q308 130 309 128Q310 127 310 127ZM299 50 305 54Q301 60 294 65Q288 69 282 69Q276 69 269 65Q262 60 258 55L264 50Q275 60 281 60Q291 60 299 50ZM191 233Q196 241 196 252Q196 268 185 280Q174 293 159 293Q147 293 140 286Q134 280 134 268Q134 249 149 234Q164 219 182 219Q185 219 187 219L187 226Q171 226 161 235Q150 244 150 258Q150 267 154 272Q159 278 167 278Q175 278 180 270Q184 263 184 254Q184 244 181 236ZM266 160 264 168Q257 167 249 167Q232 167 232 182Q232 186 242 205Q253 225 255 229Q256 233 258 240Q259 246 259 249Q259 267 248 280Q237 292 221 292Q210 292 203 286Q197 279 197 266Q197 253 205 241Q213 229 226 222L228 230Q213 240 213 257Q213 266 217 271Q221 277 229 277Q236 277 242 270Q247 263 247 253Q247 243 244 237Q242 231 234 219Q216 186 216 180Q216 169 224 163Q232 158 246 158Q261 157 266 160ZM305 207Q294 207 294 198Q294 193 296 190Q299 186 304 186Q308 186 311 189Q314 192 314 196Q314 200 311 204Q309 207 305 207ZM302 266 306 270Q301 279 293 285Q286 292 279 292Q268 292 268 276Q268 257 284 226Q288 219 288 218L297 223Q293 230 286 247Q280 264 280 268Q280 273 282 275Q284 277 287 277Q293 277 302 266ZM402 285 402 290Q400 291 384 297Q378 335 365 352Q353 369 335 369Q326 369 321 364Q316 358 316 350Q316 332 332 318Q348 303 374 294Q377 281 385 256Q372 277 361 284Q350 291 341 291Q332 291 328 286Q323 281 323 273Q323 260 334 246Q345 233 362 224Q379 215 394 215L396 222Q374 225 358 238Q342 251 342 263Q342 269 345 272Q348 275 353 275Q360 275 374 261Q387 247 393 236L400 241Q389 270 385 290ZM373 300Q356 308 344 319Q333 330 333 340Q333 344 336 347Q339 350 343 350Q351 350 359 339Q368 327 373 300Z";
const LABEL = { w: 480, h: 390 };

const BACK = Math.PI; // напис за судком
const LIMIT = 1.05; // наскільки можна відвернути судок від BACK до відгадки
const OPEN_MS = 2600;
const TILT = { min: -0.25, max: 0.6 };

const radiusAt = (y) => 0.8 + (y / 1.6) * 0.17; // корпус трохи ширшає догори

const labelTexture = (blur) => {
  const scale = 2.5;
  const canvas = document.createElement("canvas");
  canvas.width = LABEL.w * scale;
  canvas.height = LABEL.h * scale;
  const ctx = canvas.getContext("2d");
  const path = new Path2D(LETTERS);
  if (blur) {
    // розмиття зменшенням: ctx.filter не працює в Safari
    const small = document.createElement("canvas");
    small.width = 15;
    small.height = 10;
    const s = small.getContext("2d");
    s.scale(15 / LABEL.w, 10 / LABEL.h);
    s.lineWidth = 16;
    s.stroke(path);
    s.fill(path);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(small, 0, 0, canvas.width, canvas.height);
  } else {
    ctx.scale(scale, scale);
    ctx.lineJoin = "round";
    ctx.lineWidth = 6;
    ctx.stroke(path);
    ctx.fill(path);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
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

const profile = (points) => points.map(([r, y]) => new Vector2(r, y));

const buildJar = () => {
  const jar = new Group();
  const lid = new Group();
  const add = (parent, geometry, material, order = 0) => {
    const mesh = new Mesh(geometry, material);
    mesh.renderOrder = order;
    parent.add(mesh);
    return mesh;
  };

  // борщ на дні, під написом
  const soup = new MeshStandardMaterial({ color: "#9c1530", roughness: 0.28 });
  add(jar, new LatheGeometry(profile([[0, 0.03], [0.74, 0.03], [radiusAt(0.24) - 0.04, 0.24], [0, 0.24]]), 72), soup);
  const cream = add(jar, new SphereGeometry(0.2, 32, 16), new MeshStandardMaterial({ color: "#fff8ec", roughness: 0.5 }));
  cream.scale.y = 0.3;
  cream.position.set(0.22, 0.24, -0.18);
  const carrot = new MeshStandardMaterial({ color: "#f08a3c", roughness: 0.5 });
  const dill = new MeshStandardMaterial({ color: "#5f9a3c", roughness: 0.7 });
  [[-0.38, 0.2], [0.1, 0.42], [-0.12, -0.48], [0.5, 0.1]].forEach(([x, z], i) => {
    const piece = add(jar, new CylinderGeometry(0.075, 0.075, 0.035, 20), carrot);
    piece.position.set(x, 0.25, z);
    piece.rotation.set(0.15 * i, 0, 0.12);
  });
  [[-0.15, 0.1], [0.35, 0.32], [-0.5, -0.2], [0.02, -0.22], [-0.3, 0.48]].forEach(([x, z], i) => {
    const sprig = add(jar, new BoxGeometry(0.09, 0.015, 0.02), dill);
    sprig.position.set(x, 0.252, z);
    sprig.rotation.y = i * 1.3;
  });

  // пара всередині: до відгадки густа, потім лишається легка матовість пластику
  const wall = profile([[0, 0.02], [0.72, 0.02], [0.79, 0.07], [radiusAt(1.56) - 0.02, 1.56]]);
  const fog = new MeshBasicMaterial({ color: "#f1f7f7", transparent: true, opacity: 0.8, depthWrite: false, side: BackSide });
  const haze = new MeshBasicMaterial({ color: "#f1f7f7", transparent: true, opacity: 0.34, depthWrite: false, side: FrontSide });
  const inner = new LatheGeometry(wall, 72);
  add(jar, inner, fog, 1);
  add(jar, inner, haze, 3);

  const shell = new LatheGeometry(profile([[0, 0], [0.7, 0], [0.77, 0.02], [0.8, 0.07], [radiusAt(1.42), 1.42], [1.0, 1.43], [1.0, 1.47], [0.96, 1.48], [0.96, 1.62]]), 96);
  add(jar, shell, plasticMaterial(BackSide), 2);
  add(jar, shell, plasticMaterial(FrontSide), 5);
  const gloss = new MeshPhysicalMaterial({ color: "#ffffff", transparent: true, opacity: 0.05, roughness: 0.12, clearcoat: 1, depthWrite: false });
  add(jar, shell, gloss, 6);

  // напис на зовнішній стінці; ззаду його видно крізь судок віддзеркаленим
  const top = 1.28;
  const bottom = 0.38;
  const arc = ((top - bottom) * (LABEL.w / LABEL.h)) / radiusAt((top + bottom) / 2);
  const label = add(
    jar,
    new CylinderGeometry(radiusAt(top) + 0.006, radiusAt(bottom) + 0.006, top - bottom, 48, 1, true, -arc / 2, arc),
    new MeshBasicMaterial({ map: labelTexture(true), transparent: true, depthWrite: false, side: DoubleSide, opacity: 0.75 }),
    4,
  );
  label.position.y = (top + bottom) / 2;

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

  return { jar, lid, label, fog, haze };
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
    camera.position.set(0, 2.95, 6.75);
    camera.lookAt(0, 1.05, 0);

    const { jar, lid, label: sign, fog, haze } = buildJar();
    const model = new Group();
    model.add(jar, lid);
    scene.add(model);

    const s = { yaw: BACK, tilt: 0, goal: null, open: false, openAt: 0, from: BACK, shakeAt: -1e4, start: performance.now(), drag: null, touched: false };
    let frame = 0;

    const setOpenLook = (sharp) => {
      sign.material.map.dispose();
      sign.material.map = labelTexture(!sharp);
      sign.material.opacity = sharp ? 1 : 0.75;
    };

    const draw = (now) => {
      frame = 0;
      let busy = false;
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
        // напис стає чітким, коли він збоку й найменш помітний
        if (!s.sharp && k > 0.22) { s.sharp = true; setOpenLook(true); }
      } else {
        if (s.goal !== null) {
          s.yaw += (s.goal - s.yaw) * 0.14;
          if (Math.abs(s.goal - s.yaw) < 0.002) { s.yaw = s.goal; s.goal = null; } else busy = true;
          yaw = s.yaw;
        }
        // один раз легко похитується: видно, що судок об'ємний і крутиться
        const t = (now - s.start) / 2600;
        if (!calm && !s.touched && t < 1) { yaw += Math.sin(t * Math.PI * 2) * 0.4; busy = true; }
        const q = (now - s.shakeAt) / 500;
        if (!calm && q < 1) { roll = Math.sin(q * Math.PI * 5) * 0.06 * (1 - q); busy = true; }
      }
      fog.opacity = MathUtils.lerp(0.8, 0.5, part(k, 0.15, 0.6));
      haze.opacity = MathUtils.lerp(0.34, 0.0, part(k, 0.15, 0.6));
      const lift = part(k, 0.6, 1);
      lid.position.set(0.34 * lift, 1.44 + 0.5 * lift, -0.3 * lift);
      lid.rotation.set(0.12 * lift, yaw - part(k, 0.45, 0.75) * 5, -0.3 * lift, "ZXY");
      jar.rotation.y = yaw;
      model.rotation.set(s.tilt, 0, roll);
      renderer.render(scene, camera);
      if (busy) request();
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(draw); };

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      request();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    // до відгадки далі за LIMIT судок пружинить і не пускає
    const turn = (yaw) => {
      s.touched = true;
      if (s.open) { s.yaw = yaw; request(); return false; }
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
      if (over) { s.goal = BACK; handlers.current.onDodge(); request(); }
      if (!moved && e.type === "pointerup") handlers.current.onKnock();
    };
    const key = (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handlers.current.onKnock(); return; }
      const step = { ArrowLeft: -0.25, ArrowRight: 0.25 }[e.key];
      if (!step || !settled()) return;
      e.preventDefault();
      if (turn(s.yaw + step)) { s.goal = BACK; handlers.current.onDodge(); }
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("keydown", key);

    api.current = {
      open() { s.open = true; s.sharp = false; s.from = s.yaw; s.openAt = performance.now(); s.goal = null; s.drag = null; request(); },
      close() { s.open = false; s.yaw = BACK; s.tilt = 0; s.drag = null; setOpenLook(false); request(); },
      shake() { s.shakeAt = performance.now(); request(); },
    };
    resize();
    handlers.current.onReady();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("keydown", key);
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); });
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
