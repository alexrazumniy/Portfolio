import { useContext, useEffect, useRef, useState } from "react";
import { ThemeContext } from "../context/ThemeProvider";
import { TARGET_IMAGE, DARTS_PER_ROUND, TARGET_R, BULL_R, DRIFT } from "../../helpers/dartsConfig";
import { playDartThrow, playDartBull, playDartBreak } from "../utils/sound";

// Міні-гра: по морді швидко їздить маленька мішень.
// Влучив у червоне яблучко — дротик встромляється («ай!»), інакше — ламається навпіл і падає.
const UI = {
  ua: { title: "Перерва на дартс", sub: "Мішень швидко їздить по морді. Влучте в червоне яблучко — десять дротиків на раунд.", score: "Влучань", best: "Рекорд", left: "Дротиків", again: "Почати знову", over: "Кінець гри", result: "Влучань", of: "з", record: "Новий рекорд!", range: "ТИР", photo: "Тут може бути ваше фото", add: "Вставити фото", change: "Змінити", remove: "Прибрати", bad: "Це фото не відкрилося. Спробуй JPG або PNG", miss: "Хрусь!", bull: "Ай! +1" },
  ru: { title: "Перерыв на дартс", sub: "Мишень быстро ездит по морде. Попадите в красное яблочко — десять дротиков на раунд.", score: "Попаданий", best: "Рекорд", left: "Дротиков", again: "Начать снова", over: "Конец игры", result: "Попаданий", of: "из", record: "Новый рекорд!", range: "ТИР", photo: "Здесь может быть ваше фото", add: "Вставить фото", change: "Заменить", remove: "Убрать", bad: "Это фото не открылось. Попробуй JPG или PNG", miss: "Хрусь!", bull: "Ай! +1" },
  en: { title: "Darts break", sub: "The target zips around the face. Hit the red bullseye — ten darts per round.", score: "Hits", best: "Best", left: "Darts", again: "Start again", over: "Game over", result: "Hits", of: "of", record: "New record!", range: "SHOOTER", photo: "Your photo could be here", add: "Insert a photo", change: "Change", remove: "Remove", bad: "This photo did not open. Try a JPG or PNG", miss: "Crack!", bull: "Ouch! +1" },
};

// положення мішені (частки радіуса дошки) у момент часу t, с
const SPEED = 4; // швидкість руху мішені (було 1, потім 2)
const FLIGHT_MS = 200; // політ дротика; стільки ж триває dart-fly у fun.scss
const targetAt = (t) => ({
  x: DRIFT * Math.sin(t * SPEED * 0.42) * Math.cos(t * SPEED * 0.13),
  y: DRIFT * Math.sin(t * SPEED * 0.31 + 1.2),
});

// дротик: вістря в точці (0,0), хвіст угору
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

// дротик, що лежить на полиці: сталеве вістря, гранований латунний корпус, шафт і оперення
const MiniDart = ({ gone, k }) => (
  <svg className={`darts__mini${gone ? " is-gone" : ""}`} viewBox="0 0 70 16" aria-hidden="true" style={{ "--tilt": `${((k * 5) % 7) - 3}deg` }}>
    <defs>
      <linearGradient id={`mdBrass${k}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6dc8b" /><stop offset="0.5" stopColor="#c89a2e" /><stop offset="1" stopColor="#7a5a14" /></linearGradient>
      <linearGradient id={`mdSteel${k}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4f6f8" /><stop offset="0.5" stopColor="#a9b0b8" /><stop offset="1" stopColor="#5d646c" /></linearGradient>
      <linearGradient id={`mdFlight${k}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f0564a" /><stop offset="1" stopColor="#a8231b" /></linearGradient>
    </defs>
    {/* вістря */}
    <path d="M1 8 14 6.6V9.4Z" fill={`url(#mdSteel${k})`} stroke="#4c535b" strokeWidth="0.3" />
    {/* латунний корпус з насічкою */}
    <rect x="14" y="5.4" width="22" height="5.2" rx="1.6" fill={`url(#mdBrass${k})`} stroke="#6d4f10" strokeWidth="0.35" />
    <path d="M17 5.6v4.8M20 5.6v4.8M23 5.6v4.8M26 5.6v4.8M29 5.6v4.8M32 5.6v4.8" stroke="#6d4f10" strokeWidth="0.45" opacity="0.7" />
    <path d="M14.8 6.4H35" stroke="#fff4c4" strokeWidth="0.5" opacity="0.8" />
    {/* шафт */}
    <rect x="36" y="6.9" width="14" height="2.2" rx="1.1" fill="#2c2f36" />
    <path d="M37 7.3H49" stroke="#6b7280" strokeWidth="0.4" />
    {/* оперення */}
    <path d="M50 8 56 1.6 69 2.2 64.6 8 69 13.8 56 14.4Z" fill={`url(#mdFlight${k})`} stroke="#6f1812" strokeWidth="0.4" strokeLinejoin="round" />
    <path d="M52 8H66M57 3.4 59 8 57 12.6" stroke="#fff" strokeWidth="0.45" opacity="0.5" fill="none" />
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
  const [flight, setFlight] = useState(null); // дротик у польоті {id, x, y, onTarget}
  const flightTimer = useRef(0);
  const mouseDown = useRef(false);
  const [best, setBest] = useState(() => { try { return Number(localStorage.getItem("dartsBestHits")) || 0; } catch { return 0; } });
  // власне фото замість бегемота: зберігається лише в цьому браузері
  const [photo, setPhoto] = useState(() => { try { return localStorage.getItem("dartsPhoto") || ""; } catch { return ""; } });
  const [badPhoto, setBadPhoto] = useState(false);
  const fileRef = useRef(null);
  const onFile = (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f) return;
    setBadPhoto(false);
    if (!f.type.startsWith("image/")) { setBadPhoto(true); return; }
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
    img.onerror = () => { URL.revokeObjectURL(url); setBadPhoto(true); };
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

  useEffect(() => () => clearTimeout(flightTimer.current), []);

  const onThrow = (e) => {
    if (flight || left <= 0) return;
    const b = board.current.getBoundingClientRect();
    const R = b.width / 2;
    const x = (e.clientX - b.left - R) / R;
    const y = (e.clientY - b.top - R) / R;
    const p = { ...pos.current }; // де мішень у момент кліку — по ній і рахуємо влучання
    const id = Date.now();
    const dx = x - p.x, dy = y - p.y;
    // кинутий у мішень дротик летить разом із нею, тож встромляється саме туди, куди цілились
    const onTarget = Math.hypot(dx, dy) <= TARGET_R;
    const rel = { id, x: (dx / TARGET_R) * 50, y: (dy / TARGET_R) * 50 }; // у % від розміру мішені
    setFlight(onTarget ? { ...rel, onTarget } : { id, x: x * 50, y: y * 50, onTarget });
    playDartThrow();
    flightTimer.current = setTimeout(() => {
      setFlight(null);
      setThrows(throws + 1);
      if (Math.hypot(dx, dy) <= BULL_R) {
        playDartBull();
        setHit({ id, dx: dx / BULL_R, dy: dy / BULL_R });
        setStuck((s) => [...s, rel]);
        if (hits + 1 > best) { setBest(hits + 1); try { localStorage.setItem("dartsBestHits", String(hits + 1)); } catch { /* сховище недоступне */ } }
      } else {
        playDartBreak();
        const end = onTarget ? { x: pos.current.x + dx, y: pos.current.y + dy } : { x, y };
        setBroken((s) => [...s.slice(-4), { id, x: end.x * 50, y: end.y * 50 }]);
      }
    }, FLIGHT_MS);
  };
  // мишею кидаємо в мить натискання (точніше, ніж після відпускання); дотиком — на click, щоб не заважати прокрутці
  const onPointerDown = (e) => {
    mouseDown.current = e.pointerType === "mouse";
    if (mouseDown.current && e.button === 0) onThrow(e);
  };
  const onClick = (e) => {
    if (mouseDown.current) { mouseDown.current = false; return; }
    onThrow(e);
  };

  const again = () => { clearTimeout(flightTimer.current); setFlight(null); setStuck([]); setBroken([]); setThrows(0); setHit(null); };

  const flyingDart = flight && (
    <span key={flight.id} className="darts__dart is-flying" style={{ left: `${50 + flight.x}%`, top: `${50 + flight.y}%` }}>
      <i className="darts__aim" />
      <DartSvg />
    </span>
  );

  return (
    <section className="darts">
      <h2 className="darts__title">{ui.title}</h2>
      <p className="darts__sub">{ui.sub}</p>
      <div className="darts__stage">
       <div className="darts__fig">
        <div className={`darts__board${left <= 0 ? " is-done" : ""}`} ref={board} onPointerDown={onPointerDown} onClick={onClick} role="button" aria-label={ui.title}>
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
              {flight && flight.onTarget && flyingDart}
            </div>
          </div>
          {flight && !flight.onTarget && flyingDart}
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
          <span role="status">{badPhoto ? ui.bad : ui.photo}</span>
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
                  <MiniDart key={n} gone={n >= left} k={n} />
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
