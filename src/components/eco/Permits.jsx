import { createPortal } from "react-dom";
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { ThemeContext } from "../context/ThemeProvider";
import { permits } from "../../helpers/permits";
import { localize } from "../../helpers/localize";
import Reveal from "../Reveal.jsx";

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

  const step = useCallback((dir) => setOpen((i) => (i === null ? i : (i + dir + permits.length) % permits.length)), []);

  useEffect(() => {
    if (open === null) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, step]);

  const current = open === null ? null : permits[open];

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
                <span>{t("Permits term")}: {localize(p.term, language)}</span>
              </div>
            </li>
          ))}
        </ul>
        <div className="permits__controls">
          <button type="button" className="permits__arrow" onClick={() => scrollBy(-1)} aria-label={t("Permits prev")}>‹</button>
          <button type="button" className="permits__arrow" onClick={() => scrollBy(1)} aria-label={t("Permits next")}>›</button>
        </div>
      </Reveal>

      {current && createPortal(
        <div className="permits__lightbox" role="dialog" aria-modal="true" onClick={() => setOpen(null)}>
          <button type="button" className="permits__close" onClick={() => setOpen(null)} aria-label={t("Permits close")}>×</button>
          <button type="button" className="permits__nav permits__nav--prev" onClick={(e) => { e.stopPropagation(); step(-1); }} aria-label={t("Permits prev")}>‹</button>
          <div className="permits__view" onClick={(e) => e.stopPropagation()}>
            <img src={src(current.img)} alt={localize(current.type, language)} />
            <dl className="permits__facts">
              <dt>{t("Permits object")}</dt><dd>{localize(current.type, language)} · {localize(current.region, language)}</dd>
              <dt>{t("Permits issued by")}</dt><dd>{localize(current.authority, language)}</dd>
              <dt>{t("Permits term")}</dt><dd>{localize(current.term, language)}</dd>
              {current.sanitary && (<><dt>{t("Permits sanitary")}</dt><dd>{localize(current.sanitary, language)}</dd></>)}
            </dl>
            <span className="permits__count">{open + 1} / {permits.length}</span>
          </div>
          <button type="button" className="permits__nav permits__nav--next" onClick={(e) => { e.stopPropagation(); step(1); }} aria-label={t("Permits next")}>›</button>
        </div>,
        document.body
      )}
    </section>
  );
};

export default Permits;
