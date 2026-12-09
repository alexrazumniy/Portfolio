import { useContext, useRef, useState } from "react";
import { ThemeContext } from "../context/ThemeProvider";
import { TARGET_IMAGE, DARTS_PER_ROUND, RINGS } from "../../helpers/dartsConfig";
import { playDartThrow, playDartHit } from "../utils/sound";

// Міні-гра: мішень злегка погойдується, клік — кидок дротика в точку кліку
const UI = {
  ua: { title: "Перерва на дартс", sub: "Клацніть по мішені, щоб кинути дротик. П'ять кидків — рахуємо очки.", score: "Очки", best: "Рекорд", left: "Дротиків", again: "Ще раунд", miss: "Повз!" },
  ru: { title: "Перерыв на дартс", sub: "Кликните по мишени, чтобы бросить дротик. Пять бросков — считаем очки.", score: "Очки", best: "Рекорд", left: "Дротиков", again: "Ещё раунд", miss: "Мимо!" },
  en: { title: "Darts break", sub: "Click the board to throw a dart. Five throws — let's count the score.", score: "Score", best: "Best", left: "Darts", again: "Play again", miss: "Miss!" },
};
const COLORS = ["#e2483d", "#f4efe0", "#2f6b3a", "#f4efe0", "#1d1d1d"];

const Darts = () => {
  const { language } = useContext(ThemeContext);
  const ui = UI[language] || UI.ua;
  const board = useRef(null);
  const [darts, setDarts] = useState([]); // {x, y, pts, id}
  const [flying, setFlying] = useState(false);
  const [best, setBest] = useState(() => Number(localStorage.getItem("dartsBest") || 0));
  const score = darts.reduce((s, d) => s + d.pts, 0);
  const left = DARTS_PER_ROUND - darts.length;

  const onThrow = (e) => {
    if (flying || left <= 0) return;
    const b = board.current.getBoundingClientRect();
    const R = b.width / 2;
    // невеликий розкид, як у справжньому кидку
    const jitter = R * 0.06;
    const x = e.clientX - b.left - R + (Math.random() - 0.5) * jitter;
    const y = e.clientY - b.top - R + (Math.random() - 0.5) * jitter;
    const dist = Math.hypot(x, y) / R;
    const ring = RINGS.find((r) => dist <= r.r);
    const pts = ring ? ring.points : 0;
    setFlying(true);
    playDartThrow();
    setTimeout(() => {
      playDartHit(pts > 0);
      setFlying(false);
      setDarts((d) => {
        const next = [...d, { x: (x / R) * 50, y: (y / R) * 50, pts, id: Date.now() }];
        if (next.length === DARTS_PER_ROUND) {
          const total = next.reduce((s, q) => s + q.pts, 0);
          if (total > best) { setBest(total); localStorage.setItem("dartsBest", String(total)); }
        }
        return next;
      });
    }, 320);
  };

  return (
    <section className="darts">
      <h2 className="darts__title">{ui.title}</h2>
      <p className="darts__sub">{ui.sub}</p>
      <div className="darts__stage">
        <div className={`darts__board${left <= 0 ? " is-done" : ""}`} ref={board} onClick={onThrow} role="button" aria-label={ui.title}>
          <svg viewBox="-50 -50 100 100" aria-hidden="true">
            {[...RINGS].reverse().map((r, i) => (
              <circle key={r.r} r={r.r * 50} fill={COLORS[RINGS.length - 1 - i]} stroke="#b9a77a" strokeWidth="0.6" />
            ))}
            {TARGET_IMAGE && (
              <>
                <clipPath id="dartsFace"><circle r={RINGS[1].r * 50} /></clipPath>
                <image href={TARGET_IMAGE} x={-RINGS[1].r * 50} y={-RINGS[1].r * 50} width={RINGS[1].r * 100} height={RINGS[1].r * 100} clipPath="url(#dartsFace)" preserveAspectRatio="xMidYMid slice" />
              </>
            )}
          </svg>
          {darts.map((d) => (
            <span key={d.id} className="darts__dart" style={{ left: `${50 + d.x}%`, top: `${50 + d.y}%` }}>
              <i className="darts__pts">{d.pts ? `+${d.pts}` : ui.miss}</i>
            </span>
          ))}
        </div>
        <div className="darts__panel">
          <div><span>{ui.score}</span><b>{score}</b></div>
          <div><span>{ui.left}</span><b className="darts__left">{Array.from({ length: left }, (_, i) => <i key={i} className="darts__mini" />)}</b></div>
          <div><span>{ui.best}</span><b>{best}</b></div>
          {left <= 0 && (
            <button type="button" className="eco__cta-btn darts__again" onClick={() => setDarts([])}>{ui.again}</button>
          )}
        </div>
      </div>
    </section>
  );
};

export default Darts;
