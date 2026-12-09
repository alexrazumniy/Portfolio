import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ThemeContext } from "../context/ThemeProvider";
import servicesDoors from "../../helpers/servicesDoors";
import { playHover, playClick } from "../utils/sound";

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
  ua: { hint: "Гортайте стрілками, коліщатком чи свайпом. Клік — відчинити двері.", open: "Увійти", close: "Зачинити двері", inside: "Що входить", ask: "Записатися / поставити питання", prev: "Попередні двері", next: "Наступні двері", cabinet: "Кабінет" },
  en: { hint: "Browse with arrows, wheel or swipe. Click to open the door.", open: "Enter", close: "Close the door", inside: "What's included", ask: "Book / ask a question", prev: "Previous door", next: "Next door", cabinet: "Room" },
  ru: { hint: "Листайте стрелками, колёсиком или свайпом. Клик — открыть дверь.", open: "Войти", close: "Закрыть дверь", inside: "Что входит", ask: "Записаться / задать вопрос", prev: "Предыдущая дверь", next: "Следующая дверь", cabinet: "Кабинет" },
};

const Services = () => {
  const { t, language } = useContext(ThemeContext);
  const ui = UI[language] || UI.ua;
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const wheelLock = useRef(0);
  const touch = useRef(null);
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

  const onPointerDown = (e) => (touch.current = e.clientX);
  const onPointerUp = (e) => {
    if (touch.current == null) return;
    const dx = e.clientX - touch.current;
    touch.current = null;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  };

  const onDoor = (i) => {
    const off = offsetOf(i, active);
    if (off !== 0) {
      go(off);
      return;
    }
    playClick();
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
        onPointerUp={onPointerUp}
        aria-roledescription="carousel"
      >
        <button type="button" className="doors__arrow doors__arrow--prev" onClick={() => go(-1)} aria-label={ui.prev}>‹</button>
        <div className="doors__stage">
          {servicesDoors.map((d, i) => {
            const off = offsetOf(i, active);
            const abs = Math.abs(off);
            const isActive = off === 0;
            return (
              <button
                type="button"
                key={d.no}
                className={`door${isActive ? " door--active" : ""}${isActive && open ? " door--open" : ""}`}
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
                    <span className="door__panel door__panel--top" />
                    <span className="door__plate">
                      <span className="door__no">{d.no}</span>
                      <span className="door__title">{pick(d.title, language)}</span>
                    </span>
                    <span className="door__icon" aria-hidden="true">{d.icon}</span>
                    <span className="door__panel door__panel--bottom" />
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
