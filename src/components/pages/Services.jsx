import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ThemeContext } from "../context/ThemeProvider";
import servicesDoors from "../../helpers/servicesDoors";
import { playHover, playSwitch } from "../utils/sound";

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
  ua: { hint: "Крутіть двері мишкою вліво-вправо, стрілками чи свайпом. Клік — відчинити двері й зайти.", open: "Увійти", close: "Зачинити двері", inside: "Що входить", ask: "Записатися / поставити питання", prev: "Попередні двері", next: "Наступні двері", cabinet: "Кабінет", stages: "Етапи роботи", exit: "Вийти", exitTip: "Вимкнути світло й вийти з кабінету", done: "Результат" },
  en: { hint: "Drag the doors left or right, or use arrows and swipe. Click to open the door and step in.", open: "Enter", close: "Close the door", inside: "What's included", ask: "Book / ask a question", prev: "Previous door", next: "Next door", cabinet: "Room", stages: "Work stages", exit: "Exit", exitTip: "Turn off the light and leave the room", done: "Result" },
  ru: { hint: "Крутите двери мышкой влево-вправо, стрелками или свайпом. Клик — открыть дверь и войти.", open: "Войти", close: "Закрыть дверь", inside: "Что входит", ask: "Записаться / задать вопрос", prev: "Предыдущая дверь", next: "Следующая дверь", cabinet: "Кабинет", stages: "Этапы работы", exit: "Выйти", exitTip: "Выключить свет и выйти из кабинета", done: "Результат" },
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
    playSwitch(true);
    later(() => setOpen(true), 120);
    later(() => setInside(true), 520);
  };

  // вихід: кабінет «віддаляється», двері зачиняються з клацанням
  // вихід: вимикач клацає «вниз», світло в кабінеті гасне — і ми виходимо
  // 1) клац — темрява, на аркуш падає смуга світла з дверей; 2) аркуш схлопується в лінію й точку; 3) кабінет зачиняється
  const [lightOff, setLightOff] = useState(false);
  const [fold, setFold] = useState(false);
  const beamRef = useRef(null);
  const exit = () => {
    if (!inside || lightOff) return;
    // світло й силует — у видимій частині кабінету (на телефоні кабінет вищий за екран)
    const beam = beamRef.current;
    if (beam) {
      const box = beam.parentElement.getBoundingClientRect();
      const top = Math.max(0, -box.top);
      const bottom = Math.min(box.height, window.innerHeight - box.top);
      beam.style.top = `${top}px`;
      beam.style.height = `${Math.max(200, bottom - top)}px`;
      beam.style.bottom = "auto";
    }
    // одна анімація: клац — темрява й силует; тінь проходить половину,
    // а далі весь кабінет дозачиняється в тому ж напрямку (зліва направо)
    setLightOff(true);
    playSwitch(false);
    later(() => setInside(false), 230);
    later(() => { setOpen(false); setLightOff(false); setFold(false); }, 230 + 340);
  };
  // кабінет лежить поверх каруселі (position:absolute) — поки він відчинений,
  // карусель розтягується на його висоту, щоб підвал не заходив на кабінет
  const roomRef = useRef(null);
  const doorsRef = useRef(null);
  const [roomExtra, setRoomExtra] = useState(0);
  useEffect(() => {
    const el = roomRef.current;
    if (!open || !el) { setRoomExtra(0); return; }
    // висота каруселі без кабінету; двері лишаються на місці, а знизу додаємо відступ
    const base = doorsRef.current ? doorsRef.current.offsetHeight : 0;
    const upd = () => setRoomExtra(Math.max(0, el.offsetHeight + 24 - base));
    upd();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(upd) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, [open]);
  const exitRef = useRef(exit);
  exitRef.current = exit;


  const cur = servicesDoors[active];

  return (
    <main className="section eco services">
      <h1 className="title-1">{t("Services")}</h1>
      <p className="eco__intro">{t("Services intro")}</p>

      <div
        className={`doors${open ? " doors--open" : ""}`}
        ref={doorsRef}
        style={roomExtra ? { marginBottom: 8 + roomExtra } : undefined}
        onWheel={onWheel}
        onPointerDown={onPointerDown}
        onDragStart={(e) => e.preventDefault()}
        aria-roledescription="carousel"
      >
        <button type="button" className="doors__arrow doors__arrow--prev" onClick={() => go(-1)} aria-label={ui.prev}><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M40 30C36 17 22 11 10 18" /><path d="M17 11.5 9.5 18.5 18.5 23" /></svg></button>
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
        <button type="button" className="doors__arrow doors__arrow--next" onClick={() => go(1)} aria-label={ui.next}><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 30C12 17 26 11 38 18" /><path d="M31 11.5 38.5 18.5 29.5 23" /></svg></button>
        <div
          ref={roomRef}
          className={`room${inside ? " room--in" : ""}${lightOff ? " room--dark" : ""}${fold ? " room--fold" : ""}`}
          aria-hidden={!inside}
        >
          <div className="room__inner">
          {/* світло з коридору з-за спини: проріз дверей на стіні і наш силует у ньому */}
          <div className="room__beam" ref={beamRef} aria-hidden="true">
            <svg className="room__beam-light" viewBox="0 0 100 100" preserveAspectRatio="none">
              <defs>
                <linearGradient id="roomBeamG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#ffe6a8" stopOpacity="0.35" />
                  <stop offset="1" stopColor="#ffe6a8" stopOpacity="0.75" />
                </linearGradient>
              </defs>
              <polygon points="22,0 78,0 100,100 0,100" fill="url(#roomBeamG)" />
            </svg>
            {/* наша власна тінь: голова й плечі на передньому плані, ніби світло б'є з-за спини */}
            <svg className="room__beam-man" viewBox="0 0 200 200" preserveAspectRatio="xMidYMax meet">
              <ellipse cx="100" cy="66" rx="33" ry="40" />
              <path d="M84 100 L116 100 L120 118 Q160 122 182 146 Q198 166 200 200 L0 200 Q2 166 18 146 Q40 122 80 118 Z" />
            </svg>
          </div>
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
              title={ui.exitTip}
            >
              <span className="switch__plate" aria-hidden="true">
                <span className="switch__key"><i className="switch__dot" /></span>
              </span>
              <span className="switch__label">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />
                  <path d="M10 8l-4 4 4 4" />
                  <path d="M6 12h10" />
                </svg>
                {ui.exit}
              </span>
              <span className="switch__tip" aria-hidden="true">{ui.exitTip}</span>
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
