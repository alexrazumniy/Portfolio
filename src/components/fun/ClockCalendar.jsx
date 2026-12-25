/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";

// Годинник над ярличками погоди: стрілки + цифри (місцевий час відвідувача).
// Клік відкриває календар, що виїжджає зліва; його можна гортати стрілками, коліщатком або свайпом.
const TEXT = {
  ua: { locale: "uk-UA", clock: "Годинник. Відкрити календар", calendar: "Календар", today: "Сьогодні", close: "Закрити", prevM: "Попередній місяць", nextM: "Наступний місяць", prevY: "Попередній рік", nextY: "Наступний рік" },
  ru: { locale: "ru-RU", clock: "Часы. Открыть календарь", calendar: "Календарь", today: "Сегодня", close: "Закрыть", prevM: "Предыдущий месяц", nextM: "Следующий месяц", prevY: "Предыдущий год", nextY: "Следующий год" },
  en: { locale: "en-GB", clock: "Clock. Open the calendar", calendar: "Calendar", today: "Today", close: "Close", prevM: "Previous month", nextM: "Next month", prevY: "Previous year", nextY: "Next year" },
};
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// дата опівдні: перехід на літній час не зсуває день
const day = (y, m, d) => new Date(y, m, d, 12);
const key = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

const Face = ({ now }) => {
  const [h, m, s] = [now.getHours(), now.getMinutes(), now.getSeconds()];
  const hand = (deg, y2, w, color) => <line x1="12" y1="12" x2="12" y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" transform={`rotate(${deg} 12 12)`} />;
  return (
    <svg className="sky_clock" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10.6" fill="#fff" stroke="#4f9a2c" strokeWidth="1.8" />
      {[0, 90, 180, 270].map((a) => <line key={a} x1="12" y1="3.2" x2="12" y2="4.8" stroke="#6b7a66" strokeWidth="1.1" transform={`rotate(${a} 12 12)`} />)}
      {hand((h % 12) * 30 + m / 2, 7.2, 1.9, "#1f3a1c")}
      {hand(m * 6 + s / 10, 4.8, 1.4, "#1f3a1c")}
      {hand(s * 6, 4.2, 0.7, "#d9342b")}
      <circle cx="12" cy="12" r="1.2" fill="#d9342b" />
    </svg>
  );
};

const Calendar = ({ tx, now, isOpen, onClose }) => {
  const [view, setView] = useState({ y: now.getFullYear(), m: now.getMonth(), dir: 0 });
  const [picked, setPicked] = useState(null);
  const panel = useRef(null);
  const swipe = useRef(null);
  const wheelAt = useRef(0);

  const go = (step) => setView(({ y, m }) => {
    const d = day(y, m + step, 1);
    return { y: d.getFullYear(), m: d.getMonth(), dir: Math.sign(step) };
  });
  const toToday = () => {
    const n = new Date();
    setPicked(null);
    setView(({ y, m }) => ({ y: n.getFullYear(), m: n.getMonth(), dir: Math.sign((n.getFullYear() - y) * 12 + n.getMonth() - m) }));
  };

  // щоразу відкривається на поточному місяці
  useEffect(() => { if (isOpen) toToday(); }, [isOpen]);

  // коліщатко гортає місяці, а сторінка під календарем не їде
  useEffect(() => {
    const el = panel.current;
    const onWheel = (e) => {
      e.preventDefault();
      if (Math.abs(e.deltaY) < 4 || Date.now() - wheelAt.current < 220) return;
      wheelAt.current = Date.now();
      go(e.deltaY > 0 ? 1 : -1);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const start = (day(view.y, view.m, 1).getDay() + 6) % 7; // тиждень з понеділка
  const cells = Array.from({ length: 42 }, (_, i) => day(view.y, view.m, 1 - start + i));
  const fmt = (o) => new Intl.DateTimeFormat(tx.locale, o);
  const shown = picked || now;
  const diff = Math.round((day(shown.getFullYear(), shown.getMonth(), shown.getDate()) - day(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
  const pick = (d) => {
    setPicked(d);
    const step = (d.getFullYear() - view.y) * 12 + d.getMonth() - view.m;
    if (step) go(step);
  };

  return (
    <div
      ref={panel} className={`sky_cal${isOpen ? " is-open" : ""}`} role="dialog" aria-label={tx.calendar} aria-hidden={!isOpen}
      onPointerDown={(e) => { swipe.current = { x: e.clientX, y: e.clientY }; }}
      onPointerUp={(e) => {
        const s = swipe.current;
        swipe.current = null;
        if (!s) return;
        const dx = e.clientX - s.x;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.5) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="sky_cal__today">
        <span className="sky_cal__num">{shown.getDate()}</span>
        <div>
          <strong>{cap(fmt({ weekday: "long" }).format(shown))}</strong>
          <p>{fmt({ day: "numeric", month: "long", year: "numeric" }).format(shown)}</p>
          <p className="sky_cal__diff">{cap(new Intl.RelativeTimeFormat(tx.locale, { numeric: "auto" }).format(diff, "day"))}</p>
        </div>
        <button type="button" className="sky_cal__close" aria-label={tx.close} onClick={onClose}>×</button>
      </div>
      <div className="sky_cal__nav">
        <button type="button" aria-label={tx.prevY} title={tx.prevY} onClick={() => go(-12)}>«</button>
        <button type="button" aria-label={tx.prevM} title={tx.prevM} onClick={() => go(-1)}>‹</button>
        <b aria-live="polite">{cap(fmt({ month: "long" }).format(day(view.y, view.m, 1)))} {view.y}</b>
        <button type="button" aria-label={tx.nextM} title={tx.nextM} onClick={() => go(1)}>›</button>
        <button type="button" aria-label={tx.nextY} title={tx.nextY} onClick={() => go(12)}>»</button>
      </div>
      <div className="sky_cal__week" aria-hidden="true">
        {Array.from({ length: 7 }, (_, i) => <span key={i}>{cap(fmt({ weekday: "short" }).format(day(2024, 0, 1 + i)))}</span>)}
      </div>
      <div key={`${view.y}-${view.m}`} className={`sky_cal__grid sky_cal__grid--${view.dir > 0 ? "next" : view.dir < 0 ? "prev" : "still"}`}>
        {cells.map((d, i) => (
          <button
            key={i} type="button" onClick={() => pick(d)}
            aria-label={fmt({ dateStyle: "full" }).format(d)}
            aria-current={key(d) === key(now) ? "date" : undefined}
            aria-pressed={picked ? key(d) === key(picked) : undefined}
            className={[d.getMonth() !== view.m && "is-other", i % 7 > 4 && "is-weekend", key(d) === key(now) && "is-today", picked && key(d) === key(picked) && "is-picked"].filter(Boolean).join(" ")}
          >{d.getDate()}</button>
        ))}
      </div>
      <button type="button" className="sky_card__link" onClick={toToday}>{tx.today}</button>
    </div>
  );
};

const ClockCalendar = ({ language, isOpen, onToggle, onClose }) => {
  const tx = TEXT[(language || "ua").slice(0, 2)] || TEXT.ua;
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const btn = useRef(null);
  const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  return (
    <div className={`sky_chip sky_chip--clock${isOpen ? " is-open" : ""}`}>
      <button ref={btn} type="button" className="sky_chip__btn" aria-expanded={isOpen} aria-haspopup="dialog" aria-label={`${time}. ${tx.clock}`} onClick={onToggle}>
        <span className="sky_chip__icon"><Face now={now} /></span>
        <span className="sky_chip__value">{time}</span>
      </button>
      <Calendar tx={tx} now={now} isOpen={isOpen} onClose={() => { onClose(); btn.current?.focus({ preventScroll: true }); }} />
    </div>
  );
};

export default ClockCalendar;
