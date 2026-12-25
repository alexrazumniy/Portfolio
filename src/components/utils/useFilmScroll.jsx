import { useEffect, useRef, useState } from "react";

// Спільна логіка плівок (зліва — навички, справа — одногрупники):
// - без наведення плівка повільно їде вгору;
// - при наведенні: курсор вище центру плівки — гортається вгору (палець-курсор угору),
//   нижче центру — вниз (курсор лишається долонькою); що далі від центру, то швидше;
// - коліщатко й свайп теж гортають; на кожен новий кадр — onFrame (клацання).
const AUTO = 9; // px/с, повільний рух без наведення
const MAX = 260; // px/с біля краю плівки
const DEAD = 0.12; // «мертва зона» навколо центру, частка половини висоти

export default function useFilmScroll({ count, frame, frameX = frame, onFrame, horizontalQuery }) {
  const reel = useRef(null);
  const box = useRef(null);
  const st = useRef({ y: 0, hover: false, speed: 0, lastFrame: 0, lastSound: 0, lastX: null, touch: false, drag: false, px: 0, py: 0 });
  const [dir, setDir] = useState(""); // "" — долонька, "up" — палець угору
  const onFrameRef = useRef(onFrame);
  onFrameRef.current = onFrame;

  const tick = (dy) => {
    const s = st.current;
    const f = Math.floor(s.y / frame);
    if (f !== s.lastFrame) {
      s.lastFrame = f;
      const now = performance.now();
      if (now - s.lastSound > 40) { s.lastSound = now; onFrameRef.current?.(Math.min(1, Math.abs(dy) / 20), f); }
    }
  };

  useEffect(() => {
    if (!count) return;
    const mq = horizontalQuery ? window.matchMedia(horizontalQuery) : null;
    const total = count * frame;
    let raf, prev = performance.now();
    const loop = (now) => {
      const s = st.current;
      const dt = Math.min(0.1, (now - prev) / 1000);
      prev = now;
      let dy = 0;
      if (!s.hover) dy = AUTO * dt;
      else if (s.speed) { dy = s.speed * dt; s.y += dy; tick(dy); dy = 0; }
      s.y += dy;
      s.y = ((s.y % total) + total) % total;
      const horiz = mq && mq.matches;
      if (reel.current) reel.current.style.transform = horiz ? `translate3d(${-s.y * (frameX / frame)}px, 0, 0)` : `translate3d(0, ${-s.y}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [count, frame, frameX, horizontalQuery]);

  const shift = (dy) => { st.current.y += dy; tick(dy); };

  const handlers = {
    ref: box,
    // мишкою плівку можна «схопити» й крутити, як рукою
    onPointerDown: (e) => {
      if (e.pointerType === "touch" || e.button !== 0) return;
      const s = st.current;
      s.drag = true; s.speed = 0; s.px = e.clientX; s.py = e.clientY;
      setDir("");
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
    },
    onPointerUp: () => { st.current.drag = false; },
    onPointerCancel: () => { st.current.drag = false; },
    onPointerEnter: (e) => { if (e.pointerType !== "touch") st.current.hover = true; },
    onPointerLeave: () => { const s = st.current; if (s.drag) return; s.hover = false; s.speed = 0; setDir(""); },
    onPointerMove: (e) => {
      if (e.pointerType === "touch") return;
      const s = st.current;
      if (s.drag) {
        const hz = horizontalQuery && window.matchMedia(horizontalQuery).matches;
        const d = hz ? (s.px - e.clientX) * (frame / frameX) : s.py - e.clientY;
        s.px = e.clientX; s.py = e.clientY;
        shift(d);
        return;
      }
      const strip = box.current?.querySelector(".film__strip") || box.current;
      if (!strip) return;
      const r = strip.getBoundingClientRect();
      const horiz = horizontalQuery && window.matchMedia(horizontalQuery).matches;
      // від центру плівки: вище (лівіше) — назад угору, нижче (правіше) — вниз
      const rel = horiz ? (e.clientX - (r.left + r.width / 2)) / (r.width / 2) : (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      const k = Math.max(-1, Math.min(1, rel));
      if (Math.abs(k) < DEAD) { s.speed = 0; setDir(""); return; }
      const v = (Math.abs(k) - DEAD) / (1 - DEAD);
      // вище центру — кадри йдуть угору (до попередніх), нижче — до наступних
      s.speed = (k < 0 ? -1 : 1) * v * v * MAX;
      setDir(k < 0 ? "up" : "");
    },
    onWheel: (e) => shift(e.deltaY * 0.6),
    onTouchStart: (e) => { const s = st.current; s.hover = true; s.speed = 0; s.lastX = e.touches[0].clientX; s.lastY = e.touches[0].clientY; },
    onTouchMove: (e) => {
      const s = st.current;
      const horiz = horizontalQuery && window.matchMedia(horizontalQuery).matches;
      if (horiz) { const x = e.touches[0].clientX; if (s.lastX != null) shift((s.lastX - x) * (frame / frameX) * 1.5); s.lastX = x; }
      else { const y = e.touches[0].clientY; if (s.lastY != null) shift((s.lastY - y) * 1.5); s.lastY = y; }
    },
    onTouchEnd: () => { const s = st.current; s.hover = false; s.lastX = s.lastY = null; },
  };

  return { reel, handlers, dir };
}
