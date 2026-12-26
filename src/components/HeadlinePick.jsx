import { useState } from "react";
import { createPortal } from "react-dom";

// Тимчасово (26.12): вибір нового заголовка головної прямо на сайті.
// Перемикач видно лише за адресою з ?zagolovok, відвідувачі бачать звичайний заголовок.
// Коли варіант обрано: перенести його в public/locales і прибрати цей файл.
const VARIANTS = [
  ["Виробництву працювати. Місту дихати.", "Розрахунок викидів, дозволи й оцінка впливу, після яких можливе і те, й інше."],
  ["Спочатку порахувати, потім будувати", "Оцінка впливу на довкілля, дозволи й моніторинг для підприємств і громад."],
  ["Повітря спільне. Розрахунок точний.", "Інвентаризація викидів, розсіювання, дозволи та ОВД по всій Україні."],
  ["Еколог, який сам пише код", "Розрахунки викидів, а до них карти й дашборди, зрозумілі без пояснень."],
];

const picking = new URLSearchParams(window.location.search).has("zagolovok");

export const useHeadlinePick = () => {
  const [i, setI] = useState(0);
  if (!picking) return null;
  const step = (d) => setI((n) => (n + d + VARIANTS.length) % VARIANTS.length);
  return { title: VARIANTS[i][0].split(/(?<=\.) /).map((x) => <span key={x} style={{ display: "block", textWrap: "balance" }}>{x}</span>), slogan: VARIANTS[i][1], i, step };
};

export const HeadlinePick = ({ pick }) => createPortal(
  // у body: предок із transform інакше тримав би кнопки внизу сторінки, а не екрана
  <div className="headline_pick" role="group" aria-label="Вибір заголовка">
    <button type="button" onClick={() => pick.step(-1)} aria-label="Попередній заголовок">‹</button>
    <span aria-live="polite">Заголовок <b>{pick.i + 1}</b> з {VARIANTS.length}</span>
    <button type="button" onClick={() => pick.step(1)} aria-label="Наступний заголовок">›</button>
  </div>,
  document.body
);
