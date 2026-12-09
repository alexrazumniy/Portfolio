import { useContext, useEffect, useRef } from "react";
import { ThemeContext } from "./context/ThemeProvider.jsx";
import { playFilmAdvance } from "./utils/sound.jsx";

// Фото одногрупників: кладіть стиснені .webp у src/assets/students/ — підхопляться самі
const photos = Object.values(import.meta.glob("../assets/students/*.{webp,jpg,jpeg,png}", { eager: true, import: "default" }));

const TITLE = { ua: "Одногрупники", en: "Classmates", ru: "Одногруппники" };
const FRAME = 62; // висота кадру з відступом, px
const FRAME_X = 74; // ширина кадру з відступом у горизонтальній плівці
const AUTO = 9; // повільний рух угору, px/с

// Плівка праворуч: повільно їде вгору; при наведенні — гортається коліщатком або рухом миші, з клацанням на кожен кадр
const StudentsFilm = () => {
  const { language } = useContext(ThemeContext);
  const reel = useRef(null);
  const st = useRef({ y: 0, hover: false, lastFrame: 0, lastY: null, lastSound: 0 });

  useEffect(() => {
    if (!photos.length) return;
    // на телефоні плівка горизонтальна і їде вліво
    const mq = window.matchMedia("(max-width: 900px)");
    const total = photos.length * FRAME;
    let raf, prev = performance.now();
    const loop = (now) => {
      const s = st.current;
      const dt = Math.min(0.1, (now - prev) / 1000);
      prev = now;
      if (!s.hover) s.y += AUTO * dt;
      s.y = ((s.y % total) + total) % total;
      if (reel.current) reel.current.style.transform = mq.matches ? `translate3d(${-s.y * (FRAME_X / FRAME)}px, 0, 0)` : `translate3d(0, ${-s.y}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (!photos.length) return null;

  // зсув плівки вручну + клацання, коли проходить новий кадр
  const shift = (dy) => {
    const s = st.current;
    s.y += dy;
    const frame = Math.floor(s.y / FRAME);
    if (frame !== s.lastFrame) {
      s.lastFrame = frame;
      const now = performance.now();
      if (now - s.lastSound > 45) { s.lastSound = now; playFilmAdvance(Math.abs(dy) / 20); }
    }
  };

  const list = [...photos, ...photos];
  const title = TITLE[language] || TITLE.ua;

  return (
    <aside
      className="film film--right"
      aria-label={title}
      title={title}
      onPointerEnter={() => { st.current.hover = true; st.current.lastY = null; }}
      onPointerLeave={() => { st.current.hover = false; }}
      onPointerMove={(e) => {
        const s = st.current;
        if (s.lastY != null) shift((s.lastY - e.clientY) * 2.2);
        s.lastY = e.clientY;
      }}
      onWheel={(e) => shift(e.deltaY * 0.6)}
      onTouchStart={(e) => { st.current.hover = true; st.current.lastX = e.touches[0].clientX; }}
      onTouchMove={(e) => {
        const s = st.current;
        const x = e.touches[0].clientX;
        if (s.lastX != null) shift((s.lastX - x) * (FRAME / FRAME_X) * 1.5);
        s.lastX = x;
      }}
      onTouchEnd={() => { st.current.hover = false; st.current.lastX = null; }}
    >
      <div className="film__roll film__roll--top" aria-hidden="true" />
      <div className="film__strip">
        <ul className="film__reel film__reel--js" ref={reel}>
          {list.map((src, i) => (
            <li key={i} className="film__frame film__frame--photo" aria-hidden={i >= photos.length}>
              <img loading="lazy" decoding="async" src={src} alt="" draggable="false" />
            </li>
          ))}
        </ul>
      </div>
      <div className="film__roll film__roll--bottom" aria-hidden="true" />
    </aside>
  );
};

export default StudentsFilm;
