import { useEffect, useRef, useState } from "react";
import { playGiggle, playPop, playSoftClick, playTouch } from "../utils/sound.jsx";

// Прихована сторінка #/obid: відкривається лише за прямим посиланням, у меню її немає.
// Судок стоїть написом назад, тож крізь борщ видно тільки розмиті віддзеркалені літери.
// Кришка відкручується, коли вгадано напис. Жарт про українське слово, тому тексти лише українською.
const OPTIONS = [
  { id: "firm", label: "Назва японської фірми", reply: "Кришка затрусилася від сміху. У Токіо про таку фірму не чули." },
  { id: "town", label: "Містечко в Італії", reply: "Звучить гарно, але потяги туди не ходять. Кришка на місці." },
  { id: "lunch", label: "Мій обід", right: true },
  { id: "master", label: "Прізвище майстра", reply: "Майстер просив передати, що його не існує. Кришка тримається." },
];
const HINT = "Напис із того боку. Крізь борщ видно, що літери є, а які саме, не розібрати.";
const LOCKED = "Кришка не піддається. Спершу треба вгадати, що там написано.";

const RIBS = Array.from({ length: 24 }, (_, i) => 20 + i * 14);

const Box = ({ turned }) => (
  <svg viewBox="0 44 320 284" aria-hidden="true">
    <defs>
      <linearGradient id="lb-soup" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#c93a4c" />
        <stop offset="1" stopColor="#8d1730" />
      </linearGradient>
      <linearGradient id="lb-lid" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#d99a00" />
        <stop offset="0.35" stopColor="#ffd84d" />
        <stop offset="1" stopColor="#cf8f00" />
      </linearGradient>
      <filter id="lb-blur" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="8" /></filter>
      <clipPath id="lb-body"><path d="M44 120h232l-16 168q-3 22-26 22H86q-23 0-26-22z" /></clipPath>
      <clipPath id="lb-rim"><rect x="32" y="84" width="256" height="36" rx="9" /></clipPath>
    </defs>

    <ellipse cx="160" cy="312" rx="118" ry="11" fill="#000" opacity="0.14" />

    <g className="lunch__steam" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round">
      <path d="M118 108q-14-18 0-36t0-36" />
      <path d="M160 104q-14-18 0-36t0-36" />
      <path d="M202 108q-14-18 0-36t0-36" />
    </g>

    <g clipPath="url(#lb-body)">
      <rect x="40" y="118" width="240" height="196" fill="#e9f3f4" />
      <path d="M40 148q30-9 60 0t60 0 60 0 60 0v170H40z" fill="url(#lb-soup)" />
      <ellipse cx="206" cy="150" rx="30" ry="9" fill="#fff8ec" />
      <g className="lunch__text" fill="#fff6e0" filter={turned ? undefined : "url(#lb-blur)"} opacity={turned ? 1 : 0.6}>
        <text className="lunch__mi" x="116" y="234" textAnchor="end">МІ</text>
        <text className="lunch__y" x="117" y="234">Й</text>
        <text className="lunch__obid" x="155" y="234">ОБІД</text>
      </g>
      <g fill="#f08a3c"><circle cx="88" cy="182" r="9" /><circle cx="236" cy="274" r="10" /><circle cx="122" cy="284" r="7" /></g>
      <g fill="#6d1026"><rect x="180" y="268" width="30" height="8" rx="3" transform="rotate(-18 195 272)" /><rect x="82" y="258" width="28" height="8" rx="3" transform="rotate(24 96 262)" /><rect x="210" y="176" width="28" height="8" rx="3" transform="rotate(12 224 180)" /></g>
      <g fill="#7fb552"><circle cx="146" cy="176" r="4" /><circle cx="172" cy="186" r="3" /><circle cx="160" cy="268" r="4" /></g>
    </g>
    <path d="M44 120h232l-16 168q-3 22-26 22H86q-23 0-26-22z" fill="none" stroke="#8fb0b6" strokeWidth="4" />
    <path d="M62 136l12 142" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity="0.45" />

    <g className="lunch__lid">
      <rect x="32" y="84" width="256" height="36" rx="9" fill="url(#lb-lid)" />
      <g clipPath="url(#lb-rim)">
        <g className="lunch__ribs" stroke="#a87200" strokeWidth="3" opacity="0.55">
          {RIBS.map((x) => <path key={x} d={`M${x} 90v26`} />)}
        </g>
      </g>
      <path d="M46 84q4-14 20-14h188q16 0 20 14z" fill="#ffe07a" />
    </g>
  </svg>
);

const LunchBox = () => {
  const [wrong, setWrong] = useState([]);
  const [message, setMessage] = useState(HINT);
  const [shake, setShake] = useState(0); // лічильник: новий key перезапускає анімацію
  const [open, setOpen] = useState(false);
  const [turned, setTurned] = useState(false); // напис уже повернувся до глядача
  const timers = useRef([]);
  const result = useRef(null);

  const stopTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => stopTimers, []);
  // кнопки з варіантами зникають, тож переносимо фокус на привітання
  useEffect(() => { if (open) result.current?.focus({ preventScroll: true }); }, [open]);

  const knock = () => {
    if (open) return;
    playTouch();
    setShake((n) => n + 1);
    setMessage(LOCKED);
  };

  const choose = (option) => {
    if (option.right) {
      playSoftClick(true);
      setOpen(true);
      timers.current = [setTimeout(() => setTurned(true), 500), setTimeout(playPop, 1500)];
      return;
    }
    playGiggle(0.6);
    setShake((n) => n + 1);
    setWrong((list) => [...list, option.id]);
    setMessage(option.reply);
  };

  const reset = () => {
    stopTimers();
    playSoftClick(false);
    setWrong([]);
    setMessage(HINT);
    setShake(0);
    setOpen(false);
    setTurned(false);
  };

  return (
    <main className="section lunch">
      <h1 className="title-1 lunch__title">Судок, який не здається</h1>
      <p className={`lunch__lead${open ? " lunch__lead--out" : ""}`}>Усередині щось дуже смачне. Відкриється тому, хто вгадає, що на ньому написано.</p>

      <button
        key={shake}
        type="button"
        className={`lunch__box${shake && !open ? " lunch__box--shake" : ""}${open ? " lunch__box--open" : ""}`}
        onClick={knock}
        aria-label={open ? "Відкритий судок із написом «Мій обід»" : "Спробувати відкрити судок"}
      >
        <Box turned={turned} />
      </button>

      {open ? (
        <div className="lunch__result" ref={result} tabIndex={-1}>
          <h2>Мій обід!</h2>
          <p>Не фірма, не Італія і не майстер. Просто мій обід. Смачного, друже!</p>
          <button type="button" className="lunch__option" onClick={reset}>Закрити судок</button>
        </div>
      ) : (
        <>
          <p className="lunch__message" role="status">{message}</p>
          <h2 className="lunch__question">Що там написано?</h2>
          <div className="lunch__options">
            {OPTIONS.map((o) => (
              <button key={o.id} type="button" className="lunch__option" disabled={wrong.includes(o.id)} onClick={() => choose(o)}>
                {o.label}
              </button>
            ))}
          </div>
        </>
      )}
    </main>
  );
};

export default LunchBox;
