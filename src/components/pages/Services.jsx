import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ThemeContext } from "../context/ThemeProvider";
import servicesDoors from "../../helpers/servicesDoors";
import { playHover, playLatch, playDoor } from "../utils/sound";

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
  ua: { hint: "Крутіть двері мишкою вліво-вправо, стрілками чи свайпом. Клік — відчинити двері.", open: "Увійти", close: "Зачинити двері", inside: "Що входить", ask: "Записатися / поставити питання", prev: "Попередні двері", next: "Наступні двері", cabinet: "Кабінет" },
  en: { hint: "Drag the doors left or right, or use arrows and swipe. Click to open the door.", open: "Enter", close: "Close the door", inside: "What's included", ask: "Book / ask a question", prev: "Previous door", next: "Next door", cabinet: "Room" },
  ru: { hint: "Крутите двери мышкой влево-вправо, стрелками или свайпом. Клик — открыть дверь.", open: "Войти", close: "Закрыть дверь", inside: "Что входит", ask: "Записаться / задать вопрос", prev: "Предыдущая дверь", next: "Следующая дверь", cabinet: "Кабинет" },
};

const Services = () => {
  const { t, language } = useContext(ThemeContext);
  const ui = UI[language] || UI.ua;
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const [turn, setTurn] = useState(0);
  const wheelLock = useRef(0);
    const panelRef = useRef(null);

  const go = useCallback(
    (step) => {
      setOpen(false);
      setActive((a) => (a + step + N) % N);
      playHover(Math.abs(step));
    },
    []
  );

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  useEffect(() => {
    if (open && panelRef.current) {
      const id = setTimeout(() => panelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 450);
      return () => clearTimeout(id);
    }
  }, [open]);

  const onWheel = (e) => {
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0;
    if (Math.abs(d) < 12) return;
    const now = Date.now();
    if (now - wheelLock.current < 450) return;
    wheelLock.current = now;
    go(d > 0 ? 1 : -1);
  };

  // перетягування: тягнете будь-які двері вліво-вправо — карусель їде за рукою
  const stageRef = useRef(null);
  const drag = useRef({ on: false, x0: 0, dx: 0, moved: false });
  const STEP = 110;
  const setShift = (px, animate) => {
    const el = stageRef.current;
    if (!el) return;
    el.style.transition = animate ? "transform 0.45s cubic-bezier(0.22, 0.8, 0.25, 1)" : "none";
    el.style.transform = px ? `translateX(${px}px)` : "";
  };
  const onPointerDown = (e) => {
    if (e.button !== 0 || e.target.closest(".doors__arrow")) return;
    const d = drag.current;
    d.on = true; d.x0 = e.clientX; d.dx = 0; d.moved = false;
    document.body.classList.add("doors-dragging"); // кулачок стискається одразу
    const move = (ev) => {
      if (!d.on) return;
      let dx = ev.clientX - d.x0;
      if (Math.abs(dx) > 6 && !d.moved) d.moved = true;
      if (!d.moved) return;
      // перетнули крок — перекрутили на одні двері, решта руху лишається
      while (Math.abs(dx) > STEP) {
        const sgn = dx > 0 ? 1 : -1;
        go(-sgn);
        d.x0 += sgn * STEP;
        dx -= sgn * STEP;
      }
      d.dx = dx;
      setShift(dx * 0.55, false);
    };
    const up = () => {
      d.on = false;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      document.body.classList.remove("doors-dragging");
      if (Math.abs(d.dx) > STEP * 0.45) go(d.dx < 0 ? 1 : -1);
      setShift(0, true);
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
    // ручка клацає, двері скриплять (при закриванні — лише клацання)
    setTurn((n) => n + 1);
    playLatch();
    if (!open) setTimeout(playDoor, 160);
    setOpen((o) => !o);
  };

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
                    <span className="door__handle" aria-hidden="true" />
                  </span>
                  <span className="door__light" aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>
        <button type="button" className="doors__arrow doors__arrow--next" onClick={() => go(1)} aria-label={ui.next}>›</button>
      </div>

      <p className="doors__hint">{ui.hint}</p>
      <div className="doors__dots" aria-hidden="true">
        {servicesDoors.map((d, i) => (
          <span key={d.no} className={i === active ? "is-on" : ""} onClick={() => go(offsetOf(i, active))} />
        ))}
      </div>

      <section ref={panelRef} className={`cabinet${open ? " cabinet--open" : ""}`} aria-hidden={!open}>
        <div className="cabinet__inner">
          <div className="cabinet__head">
            <span className="cabinet__no">{ui.cabinet} {cur.no}</span>
            <h2 className="cabinet__title">{cur.icon} {pick(cur.title, language)}</h2>
            <p className="cabinet__lead">{pick(cur.lead, language)}</p>
          </div>
          <div className="cabinet__body">
            <div>
              <h3>{ui.inside}</h3>
              <ul className="cabinet__list">
                {pick(cur.items, language).map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </div>
            <div className="cabinet__stamp" aria-hidden="true">
              <span>{pick(cur.result, language)}</span>
            </div>
          </div>
          <div className="cabinet__actions">
            <Link
              to="/contact_me"
              state={{ topic: `${ui.cabinet} ${cur.no}: ${pick(cur.title, language)}` }}
              className="eco__cta-btn"
              tabIndex={open ? 0 : -1}
            >
              {ui.ask}
            </Link>
            <button type="button" className="cabinet__close" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>
              {ui.close}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Services;
