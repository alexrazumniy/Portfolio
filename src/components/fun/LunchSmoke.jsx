import { useEffect, useRef } from "react";

// Димок з-під кришки судка. Окреме невелике полотно ПОЗАДУ моделі: кришка закриває димок, а не навпаки.
// Струмінь збирається під кришкою, виходить у щілину під її піднятим лівим краєм і тягнеться вгору.
const SIZE = 260; // малюємо дрібно й розтягуємо: димок і так м'який, а телефону легше
const START = 1900; // мс: кришка вже відійшла
const FRAME = 33; // 30 кадрів на секунду досить

const VERTEX = "attribute vec2 p; varying vec2 uv; void main() { uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }";
const FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform float time;
uniform float power;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return v;
}
void main() {
  // y = 0 на вінці судка, y = 1 угорі полотна
  float y = (uv.y - 0.61) / 0.39;
  float up = clamp(y, 0.0, 1.0);
  // середина струменя: від горла судка вліво до краю кришки, далі вгору
  float center = mix(0.40, 0.285, smoothstep(0.0, 0.5, up)) - 0.03 * up;
  float width = mix(0.13, 0.05, smoothstep(0.0, 0.45, up)) + 0.055 * smoothstep(0.45, 1.0, up);
  // завихрення сильнішають, що вище
  float sway = (fbm(vec2(up * 2.6 - time * 0.42, time * 0.11)) - 0.47) * 0.30 * smoothstep(0.1, 1.0, up);
  float x = (uv.x - center - sway) / width;
  vec2 q = vec2(x * 1.1, up * 2.6 - time * 0.55);
  vec2 warp = vec2(fbm(q + 3.7), fbm(q + vec2(8.3, 2.8) - time * 0.08));
  float wisps = smoothstep(0.30, 0.86, fbm(q * vec2(1.5, 0.8) + warp * 1.7));
  float body = exp(-x * x * 1.25);
  float fade = smoothstep(-0.22, 0.08, y) * (1.0 - smoothstep(0.55, 1.0, y));
  float a = body * (0.18 + 0.8 * wisps) * fade * power;
  vec3 color = mix(vec3(0.70, 0.76, 0.75), vec3(1.0), smoothstep(0.1, 0.65, wisps * body));
  a = clamp(a, 0.0, 0.7);
  gl_FragColor = vec4(color * a, a);
}`;

const LunchSmoke = ({ on }) => {
  const host = useRef(null);

  useEffect(() => {
    if (!on) return undefined;
    const canvas = host.current;
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true });
    if (!gl) return undefined; // без WebGL димку просто немає
    const program = gl.createProgram();
    [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return undefined;
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const place = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, 2, gl.FLOAT, false, 0, 0);
    const time = gl.getUniformLocation(program, "time");
    const power = gl.getUniformLocation(program, "power");

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now() + (calm ? 0 : START);
    let frame = 0;
    let last = 0;
    let visible = true;
    const draw = (now) => {
      frame = calm || !visible ? 0 : requestAnimationFrame(draw);
      if (now < start || (now - last < FRAME - 2 && !calm)) return;
      last = now;
      const t = (now - start) / 1000;
      gl.uniform1f(time, calm ? 4 : t);
      gl.uniform1f(power, calm ? 1 : Math.min(1, t / 1.8));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    // поза екраном не малюємо
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(draw);
    });
    watcher.observe(canvas);
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [on]);

  return <canvas ref={host} className="lunch__smoke" width={SIZE} height={SIZE} aria-hidden="true" />;
};

export default LunchSmoke;
