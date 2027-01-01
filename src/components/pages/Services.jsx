import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ThemeContext } from "../context/ThemeProvider";
import servicesDoors from "../../helpers/servicesDoors";
import DeskScene from "../fun/DeskScene";
import DoorWindow from "../fun/DoorWindow";
import { playHover, playSwitch } from "../utils/sound";

const pick = (obj, lang) => (obj && (obj[lang] || obj.ua)) || "";
const N = servicesDoors.length;
const SLIDE_MS = 760; // тривалість переїзду ряду на одні двері
// Час від натискання, мс. На телефоні вхід і вихід на 0,3 с коротші (рух стулки — у services.scss, «двері на телефоні»).
const PHONE = "(max-width: 700px)";
const TIMES = {
  desktop: { open: 120, inside: 1250, scroll: 1380, shut: 420 },
  phone: { open: 60, inside: 950, scroll: 80, settled: 1650, shut: 350 },
};
const isPhone = () => window.matchMedia(PHONE).matches;
const mod = (x) => ((x % N) + N) % N;
// Де стоять двері на відстані a кроків від центру (0…2): зсув, глибина й нахил у справжній перспективі сцени.
// До сусіднього місця ближній край лишається в площині центральних дверей (тієї ж висоти). Далі двері їдуть убік, продовжуючи
// лінію сусідніх: ближній край такої ж висоти, як дальній край сусідніх, нахил той самий — тому зменшуються повільно й рівно.
// Між ними завжди той самий видимий проміжок, тож двері ніколи не накривають одна одну.
const place = (a, geom) => {
  const { width, perspective: P, step, tilt } = geom;
  const half = width / 2;
  const angle = tilt * Math.min(a, 1);
  if (a <= 1) return { x: a * step, z: -half * Math.sin(angle), angle };
  const next = place(a - 1, geom); // сусідні двері, ближчі до центру
  const edgeZ = next.z - half * Math.sin(next.angle);
  const edgeX = ((next.x + half * Math.cos(next.angle)) * P) / (P - edgeZ);
  const gap = step - half * Math.cos(tilt) - half;
  return { x: ((edgeX + gap) * (P - edgeZ)) / P + half * Math.cos(angle), z: edgeZ - half * Math.sin(angle), angle };
};
// найкоротша відстань по колу: -N/2 … N/2
const offsetOf = (i, active) => {
  let d = i - active;
  if (d > N / 2) d -= N;
  if (d < -N / 2) d += N;
  return d;
};

const UI = {
  ua: { hint: "Крутіть двері мишкою вліво-вправо, стрілками чи свайпом. Клік — відчинити двері й зайти.", open: "Увійти", close: "Зачинити двері", inside: "Що входить", ask: "Поставити питання", prev: "Попередні двері", next: "Наступні двері", cabinet: "Кабінет", stages: "Етапи роботи", exit: "Вийти", exitTip: "Вимкнути світло й вийти з кабінету" },
  en: { hint: "Drag the doors left or right, or use arrows and swipe. Click to open the door and step in.", open: "Enter", close: "Close the door", inside: "What's included", ask: "Ask a question", prev: "Previous door", next: "Next door", cabinet: "Room", stages: "Work stages", exit: "Exit", exitTip: "Turn off the light and leave the room" },
  ru: { hint: "Крутите двери мышкой влево-вправо, стрелками или свайпом. Клик — открыть дверь и войти.", open: "Войти", close: "Закрыть дверь", inside: "Что входит", ask: "Задать вопрос", prev: "Предыдущая дверь", next: "Следующая дверь", cabinet: "Кабинет", stages: "Этапы работы", exit: "Выйти", exitTip: "Выключить свет и выйти из кабинета" },
};

// Блок «Послуги» на сторінці «Екологія»: карусель дверей з кабінетами (окремої сторінки немає)
const Services = () => {
  const { t, language } = useContext(ThemeContext);
  const ui = UI[language] || UI.ua;
  // відкритий кабінет пам'ятається, поки користувач сам не вийде (навіть після оновлення сторінки)
  const saved = (() => { try { const v = parseInt(localStorage.getItem("cabinetOpen"), 10); return Number.isInteger(v) && v >= 0 && v < N ? v : null; } catch (e) { return null; } })();
  const [active, setActive] = useState(saved ?? 0);
  const [open, setOpen] = useState(saved !== null);
  const [turn, setTurn] = useState(0);
  const [inside, setInside] = useState(saved !== null);
  useEffect(() => {
    try { if (inside) localStorage.setItem("cabinetOpen", String(active)); else localStorage.removeItem("cabinetOpen"); } catch (e) { /* ok */ }
  }, [inside, active]);
  // телефон: місце під кабінет додаємо, коли він уже повністю розкрився, і забираємо ще до згортання —
  // інакше вся сторінка нижче перебудовується в кожному кадрі й двері смикаються
  const [settled, setSettled] = useState(saved !== null);
  const timers = useRef([]);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const wheelLock = useRef(0);

  // Увесь ряд дверей рухає одне число pos (дробовий номер дверей у центрі). Положення кожних дверей рахується з нього,
  // тому двері завжди рухаються разом і не можуть накрити одна одну — ні при швидких натисканнях, ні при перетягуванні.
  const stageRef = useRef(null);
  const row = useRef({ pos: saved ?? 0, target: saved ?? 0, vel: 0, raf: 0 });
  const geom = useRef(null); // розміри з CSS; перечитуються після зміни розміру вікна
  const applyPos = () => {
    const stage = stageRef.current;
    if (!stage) return;
    const doors = stage.querySelectorAll(".door");
    if (!geom.current) {
      const cs = getComputedStyle(stage);
      geom.current = {
        width: doors[0].offsetWidth,
        perspective: parseFloat(cs.perspective),
        step: parseFloat(cs.getPropertyValue("--row-step")),
        tilt: (parseFloat(cs.getPropertyValue("--row-tilt")) * Math.PI) / 180,
      };
    }
    doors.forEach((door, i) => {
      const off = mod(i - row.current.pos + N / 2) - N / 2;
      const abs = Math.abs(off);
      door.style.setProperty("--off", off.toFixed(4));
      door.style.setProperty("--abs", abs.toFixed(4));
      const { x, z, angle } = place(Math.min(abs, 2), geom.current);
      const side = off < 0 ? -1 : 1;
      door.style.transform = `translateX(${(side * x).toFixed(2)}px) translateZ(${z.toFixed(2)}px) rotateY(${(side * angle).toFixed(4)}rad)`;
      door.style.zIndex = String(Math.round(10 - abs * 2));
      door.classList.toggle("door--back", abs >= 1.5);
    });
  };
  // плавно доводить ряд до target; якщо він уже рухається — підхоплює поточну швидкість, без ривка
  const slide = () => {
    const r = row.current;
    cancelAnimationFrame(r.raf);
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      r.pos = r.target; r.vel = 0;
      applyPos();
      return;
    }
    const p0 = r.pos, d = r.target - p0, v0 = r.vel * SLIDE_MS, t0 = performance.now();
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - t0) / SLIDE_MS));
      r.pos = p0 + v0 * t * (1 - t) ** 2 + d * t * t * (3 - 2 * t);
      r.vel = (v0 * (1 - t) * (1 - 3 * t) + d * 6 * t * (1 - t)) / SLIDE_MS;
      if (t < 1) r.raf = requestAnimationFrame(tick);
      else { r.pos = r.target = mod(r.target); r.vel = 0; }
      applyPos();
    };
    r.raf = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(row.current.raf), []);
  useEffect(() => {
    const onResize = () => { geom.current = null; applyPos(); };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  // після кожного рендера React переписує className — повертаємо дверям їхнє поточне положення ще до кадру
  useLayoutEffect(applyPos);

  const go = useCallback(
    (step) => {
      setOpen(false);
      setInside(false);
      setSettled(false);
      row.current.target += step;
      setActive(mod(row.current.target));
      slide();
      playHover(Math.abs(step));
    },
    []
  );

  useEffect(() => {
    const onKey = (e) => {
      // на сторінці є ще карта й перегляд дозволів: клавіші слухаємо, лише коли двері на екрані й ніщо інше їх не використовує
      const box = stageRef.current?.getBoundingClientRect();
      if (!box || box.bottom < 80 || box.top > window.innerHeight - 80) return;
      if (e.target.closest?.(".leaflet-container, input, textarea, select") || document.querySelector(".permits__lightbox")) return;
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
  const drag = useRef({ on: false, x0: 0, p0: 0, moved: false });
  const STEP = typeof window !== "undefined" && window.innerWidth <= 700 ? 150 : 220;
  const onPointerDown = (e) => {
    if (e.button !== 0 || e.target.closest(".doors__arrow, .room")) return;
    const d = drag.current;
    d.on = true; d.x0 = e.clientX; d.moved = false;
    document.body.classList.add("doors-dragging"); // кулачок стискається одразу
    const move = (ev) => {
      if (!d.on) return;
      const dx = ev.clientX - d.x0;
      const r = row.current;
      if (Math.abs(dx) > 6 && !d.moved) {
        d.moved = true;
        cancelAnimationFrame(r.raf);
        r.vel = 0;
        d.p0 = r.pos + dx / STEP;
        document.body.classList.add("doors-moving", "doors-swiped");
      }
      if (!d.moved) return;
      r.pos = d.p0 - dx / STEP;
      applyPos();
      // перетнули пів кроку — активними стають сусідні двері
      const near = Math.round(r.pos);
      if (near !== Math.round(r.target)) {
        r.target = near;
        setOpen(false);
        setInside(false);
        setSettled(false);
        setActive(mod(near));
        playHover(1);
      }
    };
    const up = () => {
      d.on = false;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      document.body.classList.remove("doors-dragging", "doors-moving");
      if (d.moved) slide(); // доїжджаємо до найближчих дверей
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
    requestAnimationFrame(fitToDoor);
    const ms = isPhone() ? TIMES.phone : TIMES.desktop;
    later(() => setOpen(true), ms.open);
    if (ms.settled) later(() => setSettled(true), ms.settled);
    later(() => setInside(true), ms.inside); // двері вже відчинені, світло зайшло
    // піднімаємо кабінет у центр екрана, щоб його було зручно читати; на телефоні — одразу, разом із рухом стулки,
    // щоб прокрутка не накладалася на розкриття кабінету
    later(() => {
      const el = roomRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const nav = document.querySelector(".nav")?.getBoundingClientRect().height || 70;
      const room = r.height, vh = window.innerHeight - nav;
      // якщо кабінет вищий за екран — показуємо його верх під шапкою, інакше ставимо по центру
      const top = window.scrollY + r.top - nav - (room < vh ? Math.max(8, (vh - room) / 2 - 70) : 8);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
    }, ms.scroll);
  };

  // вихід: кабінет «віддаляється», двері зачиняються з клацанням
  // вихід: вимикач клацає «вниз», світло в кабінеті гасне — і ми виходимо
  // 1) клац — темрява, на аркуш падає смуга світла з дверей; 2) аркуш схлопується в лінію й точку; 3) кабінет зачиняється
  const [lightOff, setLightOff] = useState(false);
  const [fold, setFold] = useState(false);
  // кабінет розкривається з дверей і згортається назад до їхнього розміру
  const fitToDoor = () => {
    const room = roomRef.current;
    const door = stageRef.current?.querySelector(".door--active .door__frame");
    if (!room || !door) return;
    const r = room.getBoundingClientRect(), d = door.getBoundingClientRect();
    // саме отвір: без наличника (10px) і без відчиненої стулки ліворуч (близько третини ширини)
    room.style.setProperty("--ct", `${Math.max(0, d.top - r.top + 10)}px`);
    room.style.setProperty("--cl", `${Math.max(0, d.left - r.left + d.width * 0.34)}px`);
    room.style.setProperty("--cr", `${Math.max(0, r.right - d.right + 10)}px`);
    room.style.setProperty("--cb", `${Math.max(0, r.bottom - d.bottom)}px`);
  };
  // кабінет з'являється в DOM лише коли двері відчинені — міряємо двері одразу після цього, до першого кадру,
  // щоб розгортання йшло рівно з центру тих дверей, на які натиснули
  useLayoutEffect(() => {
    if (open && !inside) fitToDoor();
  }, [open]);
  const exit = () => {
    if (!inside || lightOff) return;
    // клац — світло гасне, і темний кабінет зменшується до розміру дверей
    fitToDoor();
    setSettled(false);
    setLightOff(true);
    playSwitch(false);
    later(() => setInside(false), 90);
    later(() => { setOpen(false); setLightOff(false); setFold(false); }, (isPhone() ? TIMES.phone : TIMES.desktop).shut);
  };
  // кабінет лежить поверх каруселі (position:absolute) — поки він відчинений,
  // карусель розтягується на його висоту, щоб підвал не заходив на кабінет
  const roomRef = useRef(null);
  const doorsRef = useRef(null);
  const [roomExtra, setRoomExtra] = useState(0);
  const grown = open && (settled || !isPhone());
  useEffect(() => {
    const el = roomRef.current;
    if (!grown || !el) {
      // після закриття лишаємо лише той відступ, без якого сторінка «підтягнулася б» і двері з'їхали б униз
      setRoomExtra((cur) => {
        if (!cur) return 0;
        const d0 = document.documentElement.scrollHeight - cur;
        return Math.max(0, Math.ceil(window.scrollY + window.innerHeight - d0 + 2));
      });
      return;
    }
    // висота каруселі без кабінету; двері лишаються на місці, а знизу додаємо відступ
    const base = doorsRef.current ? doorsRef.current.offsetHeight : 0;
    const upd = () => setRoomExtra(Math.max(0, el.offsetHeight + 24 - base));
    upd();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(upd) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, [grown]);
  const exitRef = useRef(exit);
  exitRef.current = exit;


  const cur = servicesDoors[active];
  // «топ» слідів при натисканні
  const stomp = (e) => {
    const svg = e.currentTarget.querySelector("svg");
    if (!svg) return;
    svg.classList.remove("is-stomp");
    void svg.getBoundingClientRect();
    svg.classList.add("is-stomp");
  };

  return (
    <section className="services">
      <h2 className="home_section__title">{t("Services")}</h2>
      <p className="services__lead">{t("Services intro")}</p>

      <div
        className={`doors${open ? " doors--open" : ""}`}
        ref={doorsRef}
        style={roomExtra ? { marginBottom: 8 + roomExtra } : undefined}
        onWheel={onWheel}
        onPointerDown={onPointerDown}
        onDragStart={(e) => e.preventDefault()}
        aria-roledescription="carousel"
      >
        <button type="button" className="doors__arrow doors__arrow--prev" onClick={(e) => { stomp(e); go(-1); }} aria-label={ui.prev}><svg viewBox="0 0 40 56" aria-hidden="true" className="chev chev--prev"><path d="M28 8 L10 28 L28 48" /></svg></button>
        <div className="doors__stage" ref={stageRef}>
          {servicesDoors.map((d, i) => {
            const off = offsetOf(i, active);
            const abs = Math.abs(off);
            const isActive = off === 0;
            return (
              <button
                type="button"
                key={d.no}
                className={`door${i === 0 ? " door--first" : ""}${isActive ? " door--active" : ""}${isActive && open ? " door--open" : ""}${isActive && lightOff ? " door--unlit" : ""}${isActive && turn % 2 ? " is-turn" : ""}${isActive && turn && turn % 2 === 0 ? " is-turn2" : ""}`}
                style={{ "--slot": off }}
                onClick={() => onDoor(i)}
                onMouseEnter={() => isActive && playHover(2)}
                aria-label={`${ui.cabinet} ${d.no}: ${pick(d.title, language)}`}
                aria-expanded={isActive ? open : undefined}
                tabIndex={abs > 1 ? -1 : 0}
              >
                <span className="door__frame">
                  <span className="door__room" aria-hidden="true">
                    <DoorWindow no={d.no} />
                    <DeskScene no={d.no} className="desk--door" />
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
        <button type="button" className="doors__arrow doors__arrow--next" onClick={(e) => { stomp(e); go(1); }} aria-label={ui.next}><svg viewBox="0 0 40 56" aria-hidden="true" className="chev chev--next"><path d="M12 8 L30 28 L12 48" /></svg></button>
        <div
          ref={roomRef}
          className={`room${inside ? " room--in" : ""}${lightOff ? " room--dark" : ""}${fold ? " room--fold" : ""}`}
          aria-hidden={!inside}
        >
          <div className="room__inner">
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
          <i className="room__coil" aria-hidden="true"><svg viewBox="0 0 480 22" preserveAspectRatio="none"><g className="room__coil-holes"><ellipse cx="2" cy="17" rx="2.2" ry="1.3" /><ellipse cx="16" cy="17" rx="2.2" ry="1.3" /><ellipse cx="30" cy="17" rx="2.2" ry="1.3" /><ellipse cx="44" cy="17" rx="2.2" ry="1.3" /><ellipse cx="58" cy="17" rx="2.2" ry="1.3" /><ellipse cx="72" cy="17" rx="2.2" ry="1.3" /><ellipse cx="86" cy="17" rx="2.2" ry="1.3" /><ellipse cx="100" cy="17" rx="2.2" ry="1.3" /><ellipse cx="114" cy="17" rx="2.2" ry="1.3" /><ellipse cx="128" cy="17" rx="2.2" ry="1.3" /><ellipse cx="142" cy="17" rx="2.2" ry="1.3" /><ellipse cx="156" cy="17" rx="2.2" ry="1.3" /><ellipse cx="170" cy="17" rx="2.2" ry="1.3" /><ellipse cx="184" cy="17" rx="2.2" ry="1.3" /><ellipse cx="198" cy="17" rx="2.2" ry="1.3" /><ellipse cx="212" cy="17" rx="2.2" ry="1.3" /><ellipse cx="226" cy="17" rx="2.2" ry="1.3" /><ellipse cx="240" cy="17" rx="2.2" ry="1.3" /><ellipse cx="254" cy="17" rx="2.2" ry="1.3" /><ellipse cx="268" cy="17" rx="2.2" ry="1.3" /><ellipse cx="282" cy="17" rx="2.2" ry="1.3" /><ellipse cx="296" cy="17" rx="2.2" ry="1.3" /><ellipse cx="310" cy="17" rx="2.2" ry="1.3" /><ellipse cx="324" cy="17" rx="2.2" ry="1.3" /><ellipse cx="338" cy="17" rx="2.2" ry="1.3" /><ellipse cx="352" cy="17" rx="2.2" ry="1.3" /><ellipse cx="366" cy="17" rx="2.2" ry="1.3" /><ellipse cx="380" cy="17" rx="2.2" ry="1.3" /><ellipse cx="394" cy="17" rx="2.2" ry="1.3" /><ellipse cx="408" cy="17" rx="2.2" ry="1.3" /><ellipse cx="422" cy="17" rx="2.2" ry="1.3" /><ellipse cx="436" cy="17" rx="2.2" ry="1.3" /><ellipse cx="450" cy="17" rx="2.2" ry="1.3" /><ellipse cx="464" cy="17" rx="2.2" ry="1.3" /><ellipse cx="478" cy="17" rx="2.2" ry="1.3" /></g><path className="room__coil-back" d="M11 4C14 4,15 8,18 17M25 4C28 4,29 8,32 17M39 4C42 4,43 8,46 17M53 4C56 4,57 8,60 17M67 4C70 4,71 8,74 17M81 4C84 4,85 8,88 17M95 4C98 4,99 8,102 17M109 4C112 4,113 8,116 17M123 4C126 4,127 8,130 17M137 4C140 4,141 8,144 17M151 4C154 4,155 8,158 17M165 4C168 4,169 8,172 17M179 4C182 4,183 8,186 17M193 4C196 4,197 8,200 17M207 4C210 4,211 8,214 17M221 4C224 4,225 8,228 17M235 4C238 4,239 8,242 17M249 4C252 4,253 8,256 17M263 4C266 4,267 8,270 17M277 4C280 4,281 8,284 17M291 4C294 4,295 8,298 17M305 4C308 4,309 8,312 17M319 4C322 4,323 8,326 17M333 4C336 4,337 8,340 17M347 4C350 4,351 8,354 17M361 4C364 4,365 8,368 17M375 4C378 4,379 8,382 17M389 4C392 4,393 8,396 17M403 4C406 4,407 8,410 17M417 4C420 4,421 8,424 17M431 4C434 4,435 8,438 17M445 4C448 4,449 8,452 17M459 4C462 4,463 8,466 17M473 4C476 4,477 8,480 17" /><path className="room__coil-front" d="M2 17C3 9,6 4,11 4M16 17C17 9,20 4,25 4M30 17C31 9,34 4,39 4M44 17C45 9,48 4,53 4M58 17C59 9,62 4,67 4M72 17C73 9,76 4,81 4M86 17C87 9,90 4,95 4M100 17C101 9,104 4,109 4M114 17C115 9,118 4,123 4M128 17C129 9,132 4,137 4M142 17C143 9,146 4,151 4M156 17C157 9,160 4,165 4M170 17C171 9,174 4,179 4M184 17C185 9,188 4,193 4M198 17C199 9,202 4,207 4M212 17C213 9,216 4,221 4M226 17C227 9,230 4,235 4M240 17C241 9,244 4,249 4M254 17C255 9,258 4,263 4M268 17C269 9,272 4,277 4M282 17C283 9,286 4,291 4M296 17C297 9,300 4,305 4M310 17C311 9,314 4,319 4M324 17C325 9,328 4,333 4M338 17C339 9,342 4,347 4M352 17C353 9,356 4,361 4M366 17C367 9,370 4,375 4M380 17C381 9,384 4,389 4M394 17C395 9,398 4,403 4M408 17C409 9,412 4,417 4M422 17C423 9,426 4,431 4M436 17C437 9,440 4,445 4M450 17C451 9,454 4,459 4M464 17C465 9,468 4,473 4" /><path className="room__coil-shine" d="M3.5 14C4.5 9,7 6,10 5.6M17.5 14C18.5 9,21 6,24 5.6M31.5 14C32.5 9,35 6,38 5.6M45.5 14C46.5 9,49 6,52 5.6M59.5 14C60.5 9,63 6,66 5.6M73.5 14C74.5 9,77 6,80 5.6M87.5 14C88.5 9,91 6,94 5.6M101.5 14C102.5 9,105 6,108 5.6M115.5 14C116.5 9,119 6,122 5.6M129.5 14C130.5 9,133 6,136 5.6M143.5 14C144.5 9,147 6,150 5.6M157.5 14C158.5 9,161 6,164 5.6M171.5 14C172.5 9,175 6,178 5.6M185.5 14C186.5 9,189 6,192 5.6M199.5 14C200.5 9,203 6,206 5.6M213.5 14C214.5 9,217 6,220 5.6M227.5 14C228.5 9,231 6,234 5.6M241.5 14C242.5 9,245 6,248 5.6M255.5 14C256.5 9,259 6,262 5.6M269.5 14C270.5 9,273 6,276 5.6M283.5 14C284.5 9,287 6,290 5.6M297.5 14C298.5 9,301 6,304 5.6M311.5 14C312.5 9,315 6,318 5.6M325.5 14C326.5 9,329 6,332 5.6M339.5 14C340.5 9,343 6,346 5.6M353.5 14C354.5 9,357 6,360 5.6M367.5 14C368.5 9,371 6,374 5.6M381.5 14C382.5 9,385 6,388 5.6M395.5 14C396.5 9,399 6,402 5.6M409.5 14C410.5 9,413 6,416 5.6M423.5 14C424.5 9,427 6,430 5.6M437.5 14C438.5 9,441 6,444 5.6M451.5 14C452.5 9,455 6,458 5.6M465.5 14C466.5 9,469 6,472 5.6" /></svg></i>
          <section className="room__body" role="dialog" aria-modal="true" aria-label={`${ui.cabinet} ${cur.no}`}>
            <span className="room__icon" aria-hidden="true">{cur.icon}</span>
            <p className="room__lead">{pick(cur.lead, language)}</p>

            <h3 className="room__h">{ui.stages}</h3>
            <ol className="room__steps" style={{ "--rows": Math.ceil(pick(cur.items, language).length / 2) }}>
              {pick(cur.items, language).map((it, k) => (
                <li key={it} style={{ "--k": k }}>
                  <span className="room__step-no">{k + 1}</span>
                  <span>{it}</span>
                </li>
              ))}
            </ol>

            <div className="room__actions">
              <Link
                to="/contact_me"
                state={{ topic: `${ui.cabinet} ${cur.no}: ${pick(cur.title, language)}` }}
                className="room__ask"
                tabIndex={inside ? 0 : -1}
              >
                {ui.ask}
              </Link>
              {cur.demo && (
                <Link to={cur.demo.to} className="room__ask room__ask--demo" tabIndex={inside ? 0 : -1}>
                  {pick(cur.demo.label, language)}
                </Link>
              )}
            </div>
          </section>
          <DoorWindow no={cur.no} place="room" />
          <div className="desk--room">
            <DeskScene no={cur.no} />
            {/* екран комп'ютера теж відкриває демо; для клавіатури й читачів екрана є кнопка на аркуші */}
            {cur.demo && <Link to={cur.demo.to} className="desk__screen" title={pick(cur.demo.label, language)} tabIndex={-1} aria-hidden="true" />}
          </div>
          </div>
        </div>
      </div>

      <p className="doors__hint">{ui.hint}</p>
      <div className="doors__dots" aria-hidden="true">
        {servicesDoors.map((d, i) => (
          <span key={d.no} className={i === active ? "is-on" : ""} onClick={() => go(offsetOf(i, active))} />
        ))}
      </div>

    </section>
  );
};

export default Services;
