import { useEffect } from "react";

// Кнопки біля країв екрана в спокої напівпрозорі; коли курсор близько до краю — кнопки цього боку проявляються.
// Тут лише класи на <html>, вигляд — у styles/blocks/edge_calm.scss (тільки для пристроїв із мишею).
const ZONE = 150; // px від краю, де кнопки вже проявлені
const FIRST = 4500; // мс після завантаження кнопки яскраві, щоб їх помітили
const LINGER = 450; // мс затримки перед згасанням, щоб не блимало

const SIDES = ["left", "right"];

const EdgeCalm = () => {
  useEffect(() => {
    const root = document.documentElement;
    const near = { left: false, right: false };
    const timers = {};
    let ready = false;

    const calm = (side) => root.classList.add(`edge-calm-${side}`);
    const set = (side, value) => {
      if (near[side] === value) return;
      near[side] = value;
      clearTimeout(timers[side]);
      if (value) root.classList.remove(`edge-calm-${side}`);
      else if (ready) timers[side] = setTimeout(() => calm(side), LINGER);
    };

    const onMove = (e) => {
      if (e.pointerType === "touch") return;
      set("left", e.clientX <= ZONE);
      set("right", e.clientX >= root.clientWidth - ZONE);
    };
    const onLeave = () => SIDES.forEach((side) => set(side, false));

    const first = setTimeout(() => {
      ready = true;
      SIDES.forEach((side) => { if (!near[side]) calm(side); });
    }, FIRST);
    window.addEventListener("pointermove", onMove, { passive: true });
    root.addEventListener("pointerleave", onLeave);
    return () => {
      clearTimeout(first);
      SIDES.forEach((side) => { clearTimeout(timers[side]); root.classList.remove(`edge-calm-${side}`); });
      window.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, []);
  return null;
};

export default EdgeCalm;
