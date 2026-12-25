import { Suspense, useEffect, useRef, useState } from "react";
import { lazyDecor } from "../../helpers/safeLazy";
import jarClosed from "../../assets/lunch/closed.webp";
import jarOpen from "../../assets/lunch/open.webp";
import { playGiggle, playPop, playSoftClick, playTouch } from "../utils/sound.jsx";

// об'ємна модель разом із three.js вантажиться окремо й лише тут
const LunchJar = lazyDecor(() => import("../fun/LunchJar"));

// Прихована сторінка #/obid: відкривається лише за прямим посиланням, у меню її немає.
// Судок стоїть написом назад і запітнів, тож видно тільки розмиті віддзеркалені літери.
// Кришка відкручується, коли вгадано напис. Жарт про українське слово, тому тексти лише українською.
const OPTIONS = [
  { id: "firm", label: "Назва японської фірми", reply: "Кришка затрусилася від сміху. У Токіо про таку фірму не чули." },
  { id: "town", label: "Містечко в Італії", reply: "Звучить гарно, але потяги туди не ходять. Кришка на місці." },
  { id: "lunch", label: "Мій обід", right: true },
  { id: "master", label: "Прізвище майстра", reply: "Майстер просив передати, що його не існує. Кришка тримається." },
];
const HINT = "Напис із того боку, а судок запітнів. Літери є, а які саме, не розібрати.";
const LOCKED = "Кришка не піддається. Спершу треба вгадати, що там написано.";
const DODGE = "Судок відвертається. Написом до тебе він стане, коли вгадаєш.";

const LunchBox = () => {
  const [wrong, setWrong] = useState([]);
  const [message, setMessage] = useState(HINT);
  const [shake, setShake] = useState(0); // лічильник: кожна зміна трусить судок
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false); // модель намальовано, картинка-замінник не потрібна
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

  const dodge = () => {
    playSoftClick(false);
    setMessage(DODGE);
  };

  const choose = (option) => {
    if (option.right) {
      playSoftClick(true);
      setOpen(true);
      timers.current = [setTimeout(playPop, 1600)];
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
  };

  return (
    <main className="section lunch">
      <h1 className="title-1 lunch__title">Судок, який не здається</h1>
      <p className={`lunch__lead${open ? " lunch__lead--out" : ""}`}>Усередині щось дуже смачне. Відкриється тому, хто вгадає, що на ньому написано.</p>

      <div className={`lunch__stage${open ? " lunch__stage--open" : ""}`}>
        {!ready && <img src={open ? jarOpen : jarClosed} alt="" />}
        <Suspense fallback={null}>
          <LunchJar
            open={open}
            shake={shake}
            label={open ? "Відкритий судок із написом «Мій обід». Крутиться стрілками" : "Судок написом назад. Крутиться стрілками, Enter пробує відкрити"}
            onKnock={knock}
            onDodge={dodge}
            onReady={() => setReady(true)}
            onFail={() => setReady(false)}
          />
        </Suspense>
        <span className="lunch__steam" aria-hidden="true"><i /><i /><i /></span>
      </div>
      {ready && <p className="lunch__tip">Судок можна крутити</p>}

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
