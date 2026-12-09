import { useContext, useRef, useState } from "react";
import { ThemeContext } from "../context/ThemeProvider";
import { TARGET_IMAGE, FACE_R, DARTS_PER_ROUND, RINGS } from "../../helpers/dartsConfig";
import { playDartThrow, playDartHit } from "../utils/sound";

// Міні-гра: мішень злегка погойдується, клік — кидок дротика в точку кліку
const UI = {
  ua: { title: "Перерва на дартс", sub: "Клацніть по мішені, щоб кинути дротик. П'ять кидків — рахуємо очки.", score: "Очки", best: "Рекорд", left: "Дротиків", again: "Ще раунд", miss: "Повз!", bull: "В яблучко!" },
  ru: { title: "Перерыв на дартс", sub: "Кликните по мишени, чтобы бросить дротик. Пять бросков — считаем очки.", score: "Очки", best: "Рекорд", left: "Дротиков", again: "Ещё раунд", miss: "Мимо!", bull: "В яблочко!" },
  en: { title: "Darts break", sub: "Click the board to throw a dart. Five throws — let's count the score.", score: "Score", best: "Best", left: "Darts", again: "Play again", miss: "Miss!", bull: "Bullseye!" },
};
const COLORS = ["#e2483d", "#f4efe0", "#2f6b3a", "#f4efe0", "#1d1d1d"];

const Darts = () => {
  const { language } = useContext(ThemeContext);
  const ui = UI[language] || UI.ua;
  const board = useRef(null);
  const [darts, setDarts] = useState([]); // {x, y, pts, id}
  const [old, setOld] = useState([]); // дротики попередніх раундів лишаються в мішені
  const [hit, setHit] = useState(null); // {id, dx, dy} — для «здригання» мішені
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
      const id = Date.now();
      // мішень здригається в напрямку удару
      setHit({ id, dx: Math.max(-1, Math.min(1, x / R)), dy: Math.max(-1, Math.min(1, y / R)) });
      setDarts((d) => {
        const next = [...d, { x: (x / R) * 50, y: (y / R) * 50, pts, id, bull: pts === RINGS[0].points }];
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
          <div
            key={hit ? hit.id : 0}
            className={`darts__face${hit ? " is-hit" : ""}`}
            style={hit ? { "--hx": `${hit.dx * 5}px`, "--hy": `${hit.dy * 5}px` } : undefined}
          >
          <svg viewBox="-50 -50 100 100" aria-hidden="true">
            {[...RINGS].reverse().map((r, i) => (
              <circle key={r.r} r={r.r * 50} fill={COLORS[RINGS.length - 1 - i]} stroke="#b9a77a" strokeWidth="0.6" />
            ))}
            {TARGET_IMAGE && (
              <>
                <clipPath id="dartsFace"><circle r={FACE_R * 50} /></clipPath>
                <circle r={FACE_R * 50} fill="#fff" />
                <image href={TARGET_IMAGE} x={-FACE_R * 50} y={-FACE_R * 50} width={FACE_R * 100} height={FACE_R * 100} clipPath="url(#dartsFace)" preserveAspectRatio="xMidYMid slice" />
                <circle r={FACE_R * 50} fill="none" stroke="#b9a77a" strokeWidth="1" />
                {/* внутрішні кільця — лише тонкі контури, щоб не закривати морду */}
                {RINGS.filter((r) => r.r < FACE_R).map((r) => (
                  <circle key={r.r} r={r.r * 50} fill="none" stroke="rgba(226,72,61,0.4)" strokeWidth="0.7" strokeDasharray="2 1.5" />
                ))}
              </>
            )}
          </svg>
          {old.map((d) => (
            <span key={d.id} className="darts__dart is-old" style={{ left: `${50 + d.x}%`, top: `${50 + d.y}%` }} />
          ))}
          {darts.map((d) => (
            <span key={d.id} className={`darts__dart${d.pts ? "" : " is-miss"}`} style={{ left: `${50 + d.x}%`, top: `${50 + d.y}%` }}>
              {d.pts > 0 && <i className="darts__ring" />}
              {d.bull && Array.from({ length: 10 }, (_, k) => <i key={k} className="darts__spark" style={{ "--a": `${k * 36}deg` }} />)}
              <i className={`darts__pts${d.bull ? " is-bull" : ""}`}>{d.bull ? `${ui.bull} +${d.pts}` : d.pts ? `+${d.pts}` : ui.miss}</i>
            </span>
          ))}
          </div>
        </div>
        <div className="darts__panel">
          <div><span>{ui.score}</span><b>{score}</b></div>
          <div><span>{ui.left}</span><b className="darts__left">{Array.from({ length: left }, (_, i) => <i key={i} className="darts__mini" />)}</b></div>
          <div><span>{ui.best}</span><b>{best}</b></div>
          {left <= 0 && (
            <button type="button" className="eco__cta-btn darts__again" onClick={() => { setOld((o) => [...o, ...darts].slice(-15)); setDarts([]); setHit(null); }}>{ui.again}</button>
          )}
        </div>
      </div>
    </section>
  );
};

export default Darts;
