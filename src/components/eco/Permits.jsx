import { createPortal } from "react-dom";
import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ThemeContext } from "../context/ThemeProvider";
import { permits } from "../../helpers/permits";
import { localize } from "../../helpers/localize";
import Reveal from "../Reveal.jsx";
import { playSwitch } from "../utils/sound.jsx";

const images = import.meta.glob("../../assets/permits/*.webp", { eager: true, import: "default" });
const src = (id) => images[`../../assets/permits/${id}.webp`];

// Карусель отриманих дозволів на викиди: гортання по горизонталі + повноекранний перегляд
const Permits = () => {
  const { t, language } = useContext(ThemeContext);
  const track = useRef(null);
  const [open, setOpen] = useState(null);

  const scrollBy = (dir) => {
    const el = track.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(260, el.clientWidth * 0.8), behavior: "smooth" });
  };

  // Перетягування мишкою (дотик і тачпад гортають самі)
  const drag = useRef({ down: false, moved: false, x: 0, left: 0 });
  const onPointerDown = (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = track.current;
    drag.current = { down: true, moved: false, x: e.clientX, left: el.scrollLeft };
    el.classList.add("is-drag");
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d.down) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 5) d.moved = true;
    track.current.scrollLeft = d.left - dx;
  };
  const endDrag = () => {
    drag.current.down = false;
    track.current?.classList.remove("is-drag");
  };
  const openCard = (i) => {
    if (drag.current.moved) { drag.current.moved = false; return; }
    setOpen(i);
  };

  // Повноекранний перегляд: ряд титулок, який гортається пальцем, без зациклення
  const slides = useRef(null);
  const last = permits.length - 1;
  const isOpen = open !== null;

  const goTo = useCallback((i, behavior = "smooth") => {
    const el = slides.current;
    const slide = el?.children[i];
    if (slide) el.scrollTo({ left: slide.offsetLeft - el.offsetLeft, behavior });
  }, []);

  const onSlidesScroll = () => {
    const el = slides.current;
    const width = el.children[1].offsetLeft - el.children[0].offsetLeft;
    setOpen((i) => (i === null ? i : Math.min(last, Math.max(0, Math.round(el.scrollLeft / width)))));
  };

  // Вихід вимикачем, як у кабінетах послуг: клац, світло гасне, перегляд закривається
  const [lightOff, setLightOff] = useState(false);
  const timer = useRef(0);
  const exit = useCallback(() => {
    clearTimeout(timer.current);
    setLightOff(true);
    playSwitch(false);
    timer.current = setTimeout(() => { setOpen(null); setLightOff(false); }, 280);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  const first = useRef(0);
  first.current = open;
  useLayoutEffect(() => {
    if (isOpen) goTo(first.current, "instant");
  }, [isOpen, goTo]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") exit();
      if (e.key === "ArrowRight") goTo(first.current + 1);
      if (e.key === "ArrowLeft") goTo(first.current - 1);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen, goTo, exit]);

  return (
    <section className="permits">
      <Reveal as="h2" className="home_section__title">{t("Permits title")}</Reveal>
      <Reveal as="p" className="permits__lead" delay={100}>{t("Permits lead")}</Reveal>

      <Reveal className="permits__stage" delay={150}>
        <ul className="permits__track" ref={track} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endDrag} onPointerLeave={endDrag} onPointerCancel={endDrag}>
          {permits.map((p, i) => (
            <li className="permits__card" key={p.img}>
              <button type="button" className="permits__thumb" onClick={() => openCard(i)} aria-label={t("Permits open")}>
                <img src={src(p.img)} alt={`${localize(p.type, language)}, ${localize(p.region, language)}`} loading="lazy" decoding="async" draggable={false} />
              </button>
              <div className="permits__meta">
                <b>{localize(p.type, language)}</b>
                <small>{localize(p.region, language)}</small>
              </div>
            </li>
          ))}
        </ul>
        <div className="permits__controls">
          <button type="button" className="permits__arrow" onClick={() => scrollBy(-1)} aria-label={t("Permits prev")}>‹</button>
          <button type="button" className="permits__arrow" onClick={() => scrollBy(1)} aria-label={t("Permits next")}>›</button>
        </div>
      </Reveal>

      {isOpen && createPortal(
        <div
          className={`permits__lightbox${lightOff ? " permits__lightbox--off" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-label={t("Permits title")}
          // пальцем повз титулку не закривається, щоб не вийти випадково під час гортання
          onClick={(e) => { if (e.nativeEvent.pointerType === "mouse") exit(); }}
        >
          <ul className="permits__slides" ref={slides} onScroll={onSlidesScroll}>
            {permits.map((p, i) => (
              <li className="permits__slide" key={p.img}>
                <figure className="permits__view" onClick={(e) => e.stopPropagation()}>
                  <img src={src(p.img)} alt="" loading={Math.abs(i - open) < 2 ? "eager" : "lazy"} decoding="async" draggable={false} />
                  <figcaption><b>{localize(p.type, language)}</b> · {localize(p.region, language)}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
          <button type="button" className={`switch permits__exit${lightOff ? "" : " switch--on"}`} onClick={(e) => { e.stopPropagation(); exit(); }}>
            <span className="switch__label">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />
                <path d="M10 8l-4 4 4 4" />
                <path d="M6 12h10" />
              </svg>
              {t("Permits close")}
            </span>
            <span className="switch__plate" aria-hidden="true">
              <span className="switch__key"><i className="switch__dot" /></span>
            </span>
          </button>
          <button type="button" className="permits__nav permits__nav--prev" disabled={open === 0} onClick={(e) => { e.stopPropagation(); goTo(open - 1); }} aria-label={t("Permits prev")}>‹</button>
          <button type="button" className="permits__nav permits__nav--next" disabled={open === last} onClick={(e) => { e.stopPropagation(); goTo(open + 1); }} aria-label={t("Permits next")}>›</button>
          <span className="permits__count">{open + 1} / {permits.length}</span>
        </div>,
        document.body
      )}
    </section>
  );
};

export default Permits;
