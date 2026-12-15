import { useContext, useEffect, useRef, useState } from "react";
import { ThemeContext } from "../context/ThemeProvider";
import { TARGET_IMAGE, DARTS_PER_ROUND, TARGET_R, BULL_R, DRIFT } from "../../helpers/dartsConfig";
import { playDartThrow, playDartBull, playDartBreak } from "../utils/sound";

// Міні-гра: по морді повільно їздить маленька мішень.
// Влучив у червоне яблучко — дротик встромляється («ай!»), інакше — ламається навпіл і падає.
const UI = {
  ua: { title: "Перерва на дартс", sub: "Мішень повільно їздить по морді. Влучте в червоне яблучко — десять дротиків на раунд.", score: "Влучань", best: "Рекорд", left: "Дротиків", again: "Почати знову", over: "Кінець гри", result: "Влучань", of: "з", record: "Новий рекорд!", range: "ТИР", photo: "Тут може бути ваше фото", add: "Вставити фото", change: "Змінити", remove: "Прибрати", miss: "Хрусь!", bull: "Ай! +1" },
  ru: { title: "Перерыв на дартс", sub: "Мишень медленно ездит по морде. Попадите в красное яблочко — десять дротиков на раунд.", score: "Попаданий", best: "Рекорд", left: "Дротиков", again: "Начать снова", over: "Конец игры", result: "Попаданий", of: "из", record: "Новый рекорд!", range: "ТИР", photo: "Здесь может быть ваше фото", add: "Вставить фото", change: "Заменить", remove: "Убрать", miss: "Хрусь!", bull: "Ай! +1" },
  en: { title: "Darts break", sub: "The target slowly drifts over the face. Hit the red bullseye — ten darts per round.", score: "Hits", best: "Best", left: "Darts", again: "Start again", over: "Game over", result: "Hits", of: "of", record: "New record!", range: "SHOOTING RANGE", photo: "Your photo could be here", add: "Insert a photo", change: "Change", remove: "Remove", miss: "Crack!", bull: "Ouch! +1" },
};

// положення мішені (частки радіуса дошки) у момент часу t, с
const SPEED = 2; // швидкість руху мішені (було 1)
const targetAt = (t) => ({
  x: DRIFT * Math.sin(t * SPEED * 0.42) * Math.cos(t * SPEED * 0.13),
  y: DRIFT * Math.sin(t * SPEED * 0.31 + 1.2),
});

// дротик: вістря в точці (0,0), хвіст угору-праворуч
const DartSvg = ({ part }) => (
  <svg className="darts__svg" viewBox="0 0 16 64" aria-hidden="true">
    {part !== "back" && (
      <g>
        <path d="M8 64 L6.6 52 L9.4 52 Z" fill="#c9c9c9" stroke="#777" strokeWidth="0.4" />
        <rect x="5.6" y="36" width="4.8" height="16" rx="1.6" fill="#3a3a3a" />
        <rect x="5.6" y="40" width="4.8" height="1.4" fill="#bdbdbd" />
        <rect x="5.6" y="44" width="4.8" height="1.4" fill="#bdbdbd" />
      </g>
    )}
    {part !== "front" && (
      <g>
        <rect x="6.8" y="16" width="2.4" height="20" fill="#2d2d2d" />
        <path d="M8 2 L1 18 L8 15 Z" fill="#e2483d" />
        <path d="M8 2 L15 18 L8 15 Z" fill="#b8322a" />
        <path d="M8 6 L8 20" stroke="#fff" strokeWidth="0.8" opacity="0.6" />
      </g>
    )}
  </svg>
);

const Darts = () => {
  const { language } = useContext(ThemeContext);
  const ui = UI[language] || UI.ua;
  const board = useRef(null);
  const target = useRef(null);
  const pos = useRef({ x: 0, y: 0 });
  const [stuck, setStuck] = useState([]); // дротики в яблучку {id, x, y} — у % від мішені
  const [broken, setBroken] = useState([]); // зламані {id, x, y} — у % від дошки
  const [throws, setThrows] = useState(0);
  const [hit, setHit] = useState(null);
  const [flying, setFlying] = useState(false);
  const [best, setBest] = useState(() => Number(localStorage.getItem("dartsBestHits") || 0));
  // власне фото замість бегемота: зберігається лише в цьому браузері
  const [photo, setPhoto] = useState(() => { try { return localStorage.getItem("dartsPhoto") || ""; } catch { return ""; } });
  const fileRef = useRef(null);
  const onFile = (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f || !f.type.startsWith("image/")) return;
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      const S = 480;
      const c = document.createElement("canvas");
      c.width = c.height = S;
      const side = Math.min(img.width, img.height);
      c.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, S, S);
      const data = c.toDataURL("image/jpeg", 0.85);
      URL.revokeObjectURL(url);
      setPhoto(data);
      try { localStorage.setItem("dartsPhoto", data); } catch { /* не вмістилось — лишається до перезавантаження */ }
    };
    img.src = url;
  };
  const clearPhoto = () => { setPhoto(""); try { localStorage.removeItem("dartsPhoto"); } catch { /* ignore */ } };
  const hits = stuck.length;
  const left = DARTS_PER_ROUND - throws;

  // мішень плавно їздить по морді
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const t0 = performance.now() - 4000;
    const tick = (now) => {
      const p = reduce ? { x: 0, y: 0 } : targetAt((now - t0) / 1000);
      pos.current = p;
      const el = target.current;
      if (el) el.style.transform = `translate(${(p.x * 50) / TARGET_R}%, ${(p.y * 50) / TARGET_R}%)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const onThrow = (e) => {
    if (flying || left <= 0) return;
    const b = board.current.getBoundingClientRect();
    const R = b.width / 2;
    const x = (e.clientX - b.left - R) / R;
    const y = (e.clientY - b.top - R) / R;
    const p = { ...pos.current }; // де мішень у момент кліку — по ній і рахуємо влучання
    setFlying(true);
    playDartThrow();
    setTimeout(() => {
      setFlying(false);
      const id = Date.now();
      const dx = x - p.x, dy = y - p.y;
      const n = throws + 1;
      setThrows(n);
      if (Math.hypot(dx, dy) <= BULL_R) {
        playDartBull();
        setHit({ id, dx: Math.max(-1, Math.min(1, dx / BULL_R)), dy: Math.max(-1, Math.min(1, dy / BULL_R)) });
        // координати відносно мішені (у % її розміру)
        setStuck((s) => [...s, { id, x: (dx / TARGET_R) * 50, y: (dy / TARGET_R) * 50 }]);
        if (hits + 1 > best) { setBest(hits + 1); localStorage.setItem("dartsBestHits", String(hits + 1)); }
      } else {
        playDartBreak();
        setBroken((s) => [...s.slice(-4), { id, x: x * 50, y: y * 50 }]);
      }
    }, 300);
  };

  const again = () => { setStuck([]); setBroken([]); setThrows(0); setHit(null); };

  return (
    <section className="darts">
      <h2 className="darts__title">{ui.title}</h2>
      <p className="darts__sub">{ui.sub}</p>
      <div className="darts__stage">
       <div className="darts__fig">
        <div className={`darts__board${left <= 0 ? " is-done" : ""}`} ref={board} onClick={onThrow} role="button" aria-label={ui.title}>
          <div className="darts__face">
            {(photo || TARGET_IMAGE) && <img src={photo || TARGET_IMAGE} alt="" draggable="false" />}
          </div>
          {/* мішень: її розмір = 2*TARGET_R від дошки; transform задає rAF */}
          <div className="darts__track" style={{ "--tr": TARGET_R, "--br": BULL_R / TARGET_R }}>
            <div className="darts__target" ref={target}>
              <div key={hit ? hit.id : 0} className={`darts__rings${hit ? " is-hit" : ""}`} style={hit ? { "--hx": `${hit.dx * 4}px`, "--hy": `${hit.dy * 4}px` } : undefined}>
                <i className="darts__bull" />
                {hit && Array.from({ length: 14 }, (_, k) => <b key={`${hit.id}-${k}`} className="darts__spark" style={{ "--a": `${k * (360 / 14)}deg`, "--d": `${30 + (k % 3) * 12}px` }} />)}
              </div>
              {stuck.map((d) => (
                <span key={d.id} className="darts__dart" style={{ left: `${50 + d.x}%`, top: `${50 + d.y}%` }}>
                  <DartSvg />
                  <i className="darts__pts is-bull">{ui.bull}</i>
                </span>
              ))}
            </div>
          </div>
          {left <= 0 && (
            <div className="darts__over" onClick={(e) => e.stopPropagation()} role="status">
              <b className="darts__over-title">{ui.over}</b>
              <span className="darts__over-score">{ui.result}: {hits} {ui.of} {DARTS_PER_ROUND}</span>
              {hits > 0 && hits >= best && <i className="darts__over-record">★ {ui.record}</i>}
              <button type="button" className="darts__over-btn" onClick={again}>{ui.again}</button>
            </div>
          )}
          {broken.map((d) => (
            <span key={d.id} className="darts__dart is-broken" style={{ left: `${50 + d.x}%`, top: `${50 + d.y}%` }}>
              <span className="darts__half darts__half--front"><DartSvg part="front" /></span>
              <span className="darts__half darts__half--back"><DartSvg part="back" /></span>
              {Array.from({ length: 5 }, (_, k) => <i key={k} className="darts__chip" style={{ "--a": `${-150 + k * 30}deg` }} />)}
              <i className="darts__pts">{ui.miss}</i>
            </span>
          ))}
        </div>
        <div className="darts__cap">
          <span>{ui.photo}</span>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
          <button type="button" onClick={() => fileRef.current && fileRef.current.click()}>{photo ? ui.change : ui.add}</button>
          {photo && <button type="button" onClick={clearPhoto}>{ui.remove}</button>}
        </div>
       </div>
        <div className="darts__panel">
          <i className="darts__nail darts__nail--l" /><i className="darts__nail darts__nail--r" />
          <div className="darts__sign">{ui.range}</div>
          <div className="darts__plates">
            <div className="darts__plate"><span>{ui.score}</span><b>{hits}</b></div>
            <div className="darts__plate"><span>{ui.best}</span><b>{best}</b></div>
          </div>
          <div className="darts__shelfwrap">
            <span className="darts__shelflabel">{ui.left}: {left}</span>
            {[0, 1].map((r) => (
              <div key={r} className="darts__shelf">
                {Array.from({ length: 5 }, (_, k) => r * 5 + k).map((n) => (
                  <i key={n} className={`darts__mini${n < left ? "" : " is-gone"}`} />
                ))}
              </div>
            ))}
          </div>
          <button type="button" className="darts__again" onClick={again}>{ui.again}</button>
        </div>
      </div>
    </section>
  );
};

export default Darts;
