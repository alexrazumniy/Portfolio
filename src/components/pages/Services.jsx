import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ThemeContext } from "../context/ThemeProvider";
import servicesDoors from "../../helpers/servicesDoors";
import { playHover, playSoftClick, playSwitch } from "../utils/sound";

const pick = (obj, lang) => (obj && (obj[lang] || obj.ua)) || "";
const N = servicesDoors.length;
// найкоротша відстань по колу: -N/2 … N/2
const offsetOf = (i, active) => {
  let d = i - active;
  if (d > N / 2) d -= N;
  if (d < -N / 2) d += N;
  return d;
};

const UI = {
  ua: { hint: "Крутіть двері мишкою вліво-вправо, стрілками чи свайпом. Клік — відчинити двері й зайти.", open: "Увійти", close: "Зачинити двері", inside: "Що входить", ask: "Записатися / поставити питання", prev: "Попередні двері", next: "Наступні двері", cabinet: "Кабінет", stages: "Етапи роботи", exit: "Вийти", done: "Результат" },
  en: { hint: "Drag the doors left or right, or use arrows and swipe. Click to open the door and step in.", open: "Enter", close: "Close the door", inside: "What's included", ask: "Book / ask a question", prev: "Previous door", next: "Next door", cabinet: "Room", stages: "Work stages", exit: "Exit", done: "Result" },
  ru: { hint: "Крутите двери мышкой влево-вправо, стрелками или свайпом. Клик — открыть дверь и войти.", open: "Войти", close: "Закрыть дверь", inside: "Что входит", ask: "Записаться / задать вопрос", prev: "Предыдущая дверь", next: "Следующая дверь", cabinet: "Кабинет", stages: "Этапы работы", exit: "Выйти", done: "Результат" },
};

const Services = () => {
  const { t, language } = useContext(ThemeContext);
  const ui = UI[language] || UI.ua;
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const [turn, setTurn] = useState(0);
  const [inside, setInside] = useState(false);
  const timers = useRef([]);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const wheelLock = useRef(0);

  const go = useCallback(
    (step) => {
      setOpen(false);
      setInside(false);
      setActive((a) => (a + step + N) % N);
      playHover(Math.abs(step));
    },
    []
  );

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Escape") exitRef.current?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);


  const onWheel = (e) => {
    if (inside) return;
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0;
    if (Math.abs(d) < 12) return;
    const now = Date.now();
    if (now - wheelLock.current < 450) return;
    wheelLock.current = now;
    go(d > 0 ? 1 : -1);
  };

  // перетягування: двері крутяться по колу одразу за рукою (дробовий зсув кожних дверей)
  const stageRef = useRef(null);
  const drag = useRef({ on: false, x0: 0, dx: 0, moved: false });
  const activeRef = useRef(0);
  activeRef.current = active;
  const STEP = 120;
  const applyFrac = (frac) => {
    const el = stageRef.current;
    if (!el) return;
    el.querySelectorAll(".door").forEach((door, i) => {
      const off = offsetOf(i, activeRef.current) + frac;
      const abs = Math.abs(off);
      door.style.setProperty("--off", off);
      door.style.setProperty("--abs", abs);
      door.style.zIndex = String(Math.round(10 - abs * 2));
      door.style.opacity = abs > 2.4 ? "0" : "1";
    });
  };
  // React після зміни активних дверей перемальовує цілі позиції — одразу повертаємо дробовий зсув
  useLayoutEffect(() => {
    if (drag.current.on && drag.current.moved) applyFrac(drag.current.dx / STEP);
  }, [active]);
  const step = (dir) => {
    activeRef.current = (activeRef.current + dir + N) % N;
    go(dir);
  };
  const onPointerDown = (e) => {
    if (e.button !== 0 || e.target.closest(".doors__arrow, .room")) return;
    const d = drag.current;
    d.on = true; d.x0 = e.clientX; d.dx = 0; d.moved = false;
    document.body.classList.add("doors-dragging"); // кулачок стискається одразу
    const move = (ev) => {
      if (!d.on) return;
      let dx = ev.clientX - d.x0;
      if (Math.abs(dx) > 6 && !d.moved) {
        d.moved = true;
        document.body.classList.add("doors-moving");
      }
      if (!d.moved) return;
      // перетнули пів кроку — активними стають сусідні двері, зсув рахуємо від них
      while (Math.abs(dx) > STEP / 2) {
        const sgn = dx > 0 ? 1 : -1;
        step(-sgn);
        d.x0 += sgn * STEP;
        dx -= sgn * STEP;
      }
      d.dx = dx;
      applyFrac(dx / STEP);
    };
    const up = () => {
      d.on = false;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      document.body.classList.remove("doors-dragging", "doors-moving");
      if (d.moved) applyFrac(0); // доїжджаємо до найближчих дверей
      d.dx = 0;
      // клік, що закінчує перетягування, двері не відчиняє
      if (d.moved) setTimeout(() => (d.moved = false), 0);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  const onDoor = (i) => {
    if (drag.current.moved) return;
    const off = offsetOf(i, active);
    if (off !== 0) {
      go(off);
      return;
    }
    if (open) return;
    // ручка клацає, двері скриплять і відчиняються — і ми заходимо в кабінет
    setTurn((n) => n + 1);
    playSoftClick(true);
    later(() => setOpen(true), 120);
    later(() => setInside(true), 520);
    later(() => playSwitch(true), 1000);
  };

  // вихід: кабінет «віддаляється», двері зачиняються з клацанням
  // вихід: вимикач клацає «вниз», світло в кабінеті гасне — і ми виходимо
  const [lightOff, setLightOff] = useState(false);
  const exit = () => {
    if (!inside || lightOff) return;
    setLightOff(true);
    playSwitch(false);
    later(() => {
      setInside(false);
      later(() => { setOpen(false); setLightOff(false); }, 450);
    }, 380);
  };
  const exitRef = useRef(exit);
  exitRef.current = exit;


  const cur = servicesDoors[active];

  return (
    <main className="section eco services">
      <h1 className="title-1">{t("Services")}</h1>
      <p className="eco__intro">{t("Services intro")}</p>

      <div
        className={`doors${open ? " doors--open" : ""}`}
        onWheel={onWheel}
        onPointerDown={onPointerDown}
        onDragStart={(e) => e.preventDefault()}
        aria-roledescription="carousel"
      >
        <button type="button" className="doors__arrow doors__arrow--prev" onClick={() => go(-1)} aria-label={ui.prev}>‹</button>
        <div className="doors__stage" ref={stageRef}>
          {servicesDoors.map((d, i) => {
            const off = offsetOf(i, active);
            const abs = Math.abs(off);
            const isActive = off === 0;
            return (
              <button
                type="button"
                key={d.no}
                className={`door${isActive ? " door--active" : ""}${isActive && open ? " door--open" : ""}${isActive && turn % 2 ? " is-turn" : ""}${isActive && turn && turn % 2 === 0 ? " is-turn2" : ""}`}
                style={{
                  "--off": off,
                  "--abs": abs,
                  zIndex: 10 - abs,
                  opacity: abs > 2 ? 0 : 1,
                  pointerEvents: abs > 2 ? "none" : "auto",
                }}
                onClick={() => onDoor(i)}
                onMouseEnter={() => isActive && playHover(2)}
                aria-label={`${ui.cabinet} ${d.no}: ${pick(d.title, language)}`}
                aria-expanded={isActive ? open : undefined}
                tabIndex={abs > 1 ? -1 : 0}
              >
                <span className="door__frame">
                  <span className="door__room" aria-hidden="true">
                    <span className="door__room-icon">{d.icon}</span>
                  </span>
                  <span className="door__leaf">
                    <span className="door__badge" aria-hidden="true"><b>{d.no}</b></span>
                    <span className="door__plate">
                      <span className="door__title">{pick(d.title, language)}</span>
                    </span>
                    <span className="door__icon" aria-hidden="true">{d.icon}</span>
                    <span className="door__handle" aria-hidden="true">
                      <svg viewBox="0 0 40 34" width="40" height="34">
                        <defs>
                          <linearGradient id={`brass${d.no}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0" stopColor="#fbe9a6" />
                            <stop offset="0.5" stopColor="#d4ad48" />
                            <stop offset="1" stopColor="#9c7623" />
                          </linearGradient>
                        </defs>
                        {/* накладка з шпариною */}
                        <rect x="25" y="3" width="10" height="28" rx="5" fill={`url(#brass${d.no})`} stroke="#8a6418" strokeWidth="0.8" />
                        <ellipse cx="30" cy="24" rx="1.6" ry="2.6" fill="#4a3510" />
                        {/* ручка-важіль із завитком на кінці */}
                        <g className="door__lever">
                          <path d="M30 10 H9 q-6 0 -6 5 q0 4 4 4 q2.5 0 2.5 -2.5" fill="none" stroke="#8a6418" strokeWidth="5.4" strokeLinecap="round" strokeLinejoin="round" />
                          <path d="M30 10 H9 q-6 0 -6 5 q0 4 4 4 q2.5 0 2.5 -2.5" fill="none" stroke={`url(#brass${d.no})`} strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
                          <circle cx="30" cy="10" r="4.2" fill={`url(#brass${d.no})`} stroke="#8a6418" strokeWidth="0.8" />
                        </g>
                      </svg>
                    </span>
                  </span>
                  <span className="door__light" aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>
        <button type="button" className="doors__arrow doors__arrow--next" onClick={() => go(1)} aria-label={ui.next}>›</button>
        <div
          className={`room${inside ? " room--in" : ""}${lightOff ? " room--dark" : ""}`}
          aria-hidden={!inside}
        >
          <div className="room__inner">
          {/* перова ручка, що лежить на столі поруч з аркушем */}
          <svg className="room__pen" viewBox="0 0 220 30" aria-hidden="true">
            <defs>
              <linearGradient id="penBody" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#4a4a4a" />
                <stop offset="0.35" stopColor="#1b1b1b" />
                <stop offset="1" stopColor="#050505" />
              </linearGradient>
              <linearGradient id="penGold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fff1b0" />
                <stop offset="0.5" stopColor="#d4a93e" />
                <stop offset="1" stopColor="#8a6418" />
              </linearGradient>
            </defs>
            {/* перо */}
            <path d="M2 15 L26 9 L30 15 L26 21 Z" fill="url(#penGold)" />
            <line x1="6" y1="15" x2="26" y2="15" stroke="#6b4a0c" strokeWidth="0.8" />
            {/* корпус і ковпачок */}
            <rect x="28" y="8" width="70" height="14" rx="5" fill="url(#penBody)" />
            <rect x="96" y="7.5" width="5" height="15" fill="url(#penGold)" />
            <rect x="101" y="7" width="110" height="16" rx="7" fill="url(#penBody)" />
            {/* кліпса */}
            <path d="M120 5 H200 q6 0 6 4 v1 H126 q-6 0 -6 -5 Z" fill="url(#penGold)" />
            <rect x="203" y="7" width="8" height="16" rx="4" fill="url(#penGold)" />
          </svg>
          <header className="room__bar">
            <span className="room__badge"><b>{cur.no}</b></span>
            <div className="room__name">
              <span className="room__no">{ui.cabinet} {cur.no}</span>
              <h2 className="room__title">{pick(cur.title, language)}</h2>
            </div>
            <button
              type="button"
              className={`switch${inside && !lightOff ? " switch--on" : ""}`}
              onClick={exit}
              tabIndex={inside ? 0 : -1}
              aria-label={ui.exit}
              title={ui.exit}
            >
              <span className="switch__plate">
                <span className="switch__rocker" />
              </span>
              <span className="switch__label">{ui.exit}</span>
            </button>
          </header>
          <section className="room__body" role="dialog" aria-modal="true" aria-label={`${ui.cabinet} ${cur.no}`}>
            <span className="room__icon" aria-hidden="true">{cur.icon}</span>
            <p className="room__lead">{pick(cur.lead, language)}</p>

            <h3 className="room__h">{ui.stages}</h3>
            <ol className="room__steps">
              {pick(cur.items, language).map((it, k) => (
                <li key={it} style={{ "--k": k }}>
                  <span className="room__step-no">{k + 1}</span>
                  <span>{it}</span>
                </li>
              ))}
              <li className="room__step--done" style={{ "--k": pick(cur.items, language).length }}>
                <span className="room__step-no">✓</span>
                <span><b>{ui.done}:</b> {pick(cur.result, language)}</span>
              </li>
            </ol>

            <div className="room__actions">
              <Link
                to="/contact_me"
                state={{ topic: `${ui.cabinet} ${cur.no}: ${pick(cur.title, language)}` }}
                className="eco__cta-btn"
                tabIndex={inside ? 0 : -1}
              >
                {ui.ask}
              </Link>
            </div>
          </section>
          </div>
        </div>
      </div>

      <p className="doors__hint">{ui.hint}</p>
      <div className="doors__dots" aria-hidden="true">
        {servicesDoors.map((d, i) => (
          <span key={d.no} className={i === active ? "is-on" : ""} onClick={() => go(offsetOf(i, active))} />
        ))}
      </div>

    </main>
  );
};

export default Services;
