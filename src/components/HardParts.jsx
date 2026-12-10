import { useContext, useEffect, useRef, useState } from "react";
import { ThemeContext } from "./context/ThemeProvider.jsx";
import Reveal from "./Reveal";
import { playHover, playCrumple, playKick, playInflate, playPop } from "./utils/sound.jsx";

// «Div по центру»: квадратик тікає від курсора, ніби його буцнули,
// відлітає з обертом, відскакує від країв і потім неохоче повертається в центр.
const KickBox = () => {
  const area = useRef(null);
  const box = useRef(null);
  const st = useRef({ x: 0, y: 0, r: 0, last: 0, timer: 0 });

  const place = (x, y, r, ms, ease) => {
    const el = box.current;
    if (!el) return;
    el.style.transition = `transform ${ms}ms ${ease}`;
    el.style.transform = `translate(${x}px, ${y}px) rotate(${r}deg)`;
  };

  useEffect(() => () => clearTimeout(st.current.timer), []);

  const onMove = (e) => {
    const a = area.current, b = box.current;
    if (!a || !b) return;
    const s = st.current;
    const br = b.getBoundingClientRect();
    const cx = br.left + br.width / 2, cy = br.top + br.height / 2;
    const dx = cx - e.clientX, dy = cy - e.clientY;
    const dist = Math.hypot(dx, dy);
    const now = performance.now();
    if (dist > 34 || now - s.last < 450) return;
    s.last = now;
    // напрямок від курсора + трохи випадковості
    const ang = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.6;
    const power = 55 + Math.random() * 40;
    // межі сірого поля з запасом на оберт квадратика (півдіагональ ≈ 13px)
    const ar = a.getBoundingClientRect();
    const maxX = Math.max(0, ar.width / 2 - 14), maxY = Math.max(0, ar.height / 2 - 14);
    const bounce = (v, m) => {
      // відбиття від стінок, поки не опиниться всередині
      for (let k = 0; k < 4 && (v > m || v < -m); k++) v = v > m ? 2 * m - v : -2 * m - v;
      return Math.max(-m, Math.min(m, v));
    };
    s.x = bounce(s.x + Math.cos(ang) * power, maxX);
    s.y = bounce(s.y + Math.sin(ang) * power, maxY);
    const turns = 1 + Math.floor(Math.random() * 3); // 1–3 чверті оберту
    s.r += (Math.cos(ang) >= 0 ? 1 : -1) * turns * 90;
    // повільне ковзання без «перельоту», щоб не виходив за межі
    place(s.x, s.y, s.r, 1100, "cubic-bezier(0.22, 0.8, 0.3, 1)");
    playKick(turns);
    clearTimeout(s.timer);
    s.timer = setTimeout(() => {
      s.x = 0; s.y = 0;
      s.r = Math.round(s.r / 90) * 90;
      place(0, 0, s.r, 1400, "cubic-bezier(0.3, 0.7, 0.3, 1)");
      playKick(1, 0.45);
    }, 2200);
  };

  return (
    <span className="hd hd--center" ref={area} onPointerMove={onMove}>
      <span className="hd__kick" ref={box} />
    </span>
  );
};

// «Що давалося найважче» — ряди по 4 стікери внахльост.
// Наведення: стікер піднімається і показує, що ви на ньому.
// Клік: стікер «жмакається» і стає активним, його міні-демо грає.
const NOTES = [
  { kind: "array", ua: ["Масиви та їхні методи", "reduce — метод, створений, щоб ти відчув себе дурнем. Працює. Чому — не знає ніхто, включно з автором."], en: ["Arrays and their methods", "reduce exists to make you feel stupid. It works. Nobody knows why, the author included."], ru: ["Массивы и их методы", "reduce — метод, созданный, чтобы ты почувствовал себя дураком. Работает. Почему — не знает никто, включая автора."] },
  { kind: "async", ua: ["Асинхронність", "await — мистецтво чекати відповідь, яка прийде рівно через секунду після дедлайну. Як дозвіл, тільки без печатки."], en: ["Asynchrony", "await: the art of waiting for an answer that arrives exactly one second after the deadline. Like a permit, minus the stamp."], ru: ["Асинхронность", "await — искусство ждать ответ, который придёт ровно через секунду после дедлайна. Как разрешение, только без печати."] },
  { kind: "center", ua: ["Div по центру", "Людство висадилось на Місяць. Я три дні центрував div. Перемога за flexbox, моральна поразка — за мною."], en: ["Centering a div", "Humanity landed on the Moon. I spent three days centering a div. Flexbox won; the moral defeat is all mine."], ru: ["Div по центру", "Человечество высадилось на Луну. Я три дня центрировал div. Победа за flexbox, моральное поражение — за мной."] },
  { kind: "this", ua: ["Що таке this", "this вказує на що завгодно, крім того, на що ти думаєш. Статус стосунків: «все складно»."], en: ["What is this", "this points to anything except what you think it does. Relationship status: it's complicated."], ru: ["Что такое this", "this указывает на что угодно, кроме того, на что ты думаешь. Статус отношений: «всё сложно»."] },
  { kind: "closure", ua: ["Замикання", "Функція, яка пам'ятає все. Як колишня. І так само тягне за собою зайву пам'ять."], en: ["Closures", "A function that remembers everything. Like an ex. And just as good at hogging memory."], ru: ["Замыкания", "Функция, которая помнит всё. Как бывшая. И так же тащит за собой лишнюю память."] },
  { kind: "redux", ua: ["Redux", "П'ять файлів, три абстракції й одна галочка. Відчуття, ніби оформлюєш ОВД на зміну кольору кнопки."], en: ["Redux", "Five files, three abstractions and one checkbox. Like filing an environmental impact report to recolour a button."], ru: ["Redux", "Пять файлов, три абстракции и одна галочка. Ощущение, будто оформляешь ОВОС на смену цвета кнопки."] },
  { kind: "regex", ua: ["Регулярні вирази", "Написав — працює. Через тиждень читаєш — прокляття давніх шумерів. Чіпати страшно, видаляти — ще страшніше."], en: ["Regular expressions", "Wrote it, it works. A week later it reads like an ancient Sumerian curse. Scary to touch, scarier to delete."], ru: ["Регулярные выражения", "Написал — работает. Через неделю читаешь — проклятие древних шумеров. Трогать страшно, удалять — ещё страшнее."] },
  { kind: "props", ua: ["Пропси", "Передаєш дані крізь десять компонентів, жоден з яких про них і знати не хотів. Бюрократія, але в JS."], en: ["Props", "Passing data through ten components, none of which wanted to know. Bureaucracy, but in JS."], ru: ["Пропсы", "Передаёшь данные через десять компонентов, ни один из которых о них знать не хотел. Бюрократия, но в JS."] },
  { kind: "context", ua: ["Context", "Рішення проблеми пропсів, яке елегантно створює три нові. Зате звучить солідно на співбесіді."], en: ["Context", "A fix for prop drilling that elegantly creates three new problems. Sounds great in interviews, though."], ru: ["Context", "Решение проблемы пропсов, которое элегантно создаёт три новые. Зато солидно звучит на собеседовании."] },
  { kind: "git", ua: ["Git merge", "<<<<<<< HEAD — момент, коли розумієш: конфлікт не в коді. Конфлікт із самим собою вчорашнім."], en: ["Git merge", "<<<<<<< HEAD — when you realise the conflict isn't in the code. It's with yesterday's you."], ru: ["Git merge", "<<<<<<< HEAD — момент, когда понимаешь: конфликт не в коде. Конфликт с самим собой вчерашним."] },
  { kind: "zindex", ua: ["z-index", "z-index: 9999. Не допомогло. 999999. Модалка все одно під футером. Віра в CSS — теж."], en: ["z-index", "z-index: 9999. Nope. 999999. The modal is still under the footer. So is my faith in CSS."], ru: ["z-index", "z-index: 9999. Не помогло. 999999. Модалка всё равно под футером. Вера в CSS — тоже."] },
  { kind: "node", ua: ["node_modules", "Важить більше, ніж дипломна, фото з відпустки й совість разом. І все це — щоб вивести «Hello world»."], en: ["node_modules", "Weighs more than my thesis, holiday photos and conscience combined. All to print “Hello world”."], ru: ["node_modules", "Весит больше, чем диплом, фото из отпуска и совесть вместе. И всё это — чтобы вывести «Hello world»."] },
];
const PER_ROW = 4;

const UI = {
  ua: { title: "Що давалося найважче", sub: "Чесно, з усмішкою. Наведіть на стікер, клацніть — і пожмакайте. Подвійний клік — лопнути." },
  en: { title: "What was hardest to learn", sub: "Honestly, with a smile. Hover over a sticky note, click to squish it. Double-click to pop it." },
  ru: { title: "Что давалось сложнее всего", sub: "Честно, с улыбкой. Наведите на стикер, кликните — и помните его. Двойной клик — лопнуть." },
};

// міні-демо на кожному стікері; оживає, коли стікер активний або під курсором
const Demo = ({ kind }) => {
  switch (kind) {
    case "array":
      return (
        <code className="hd hd--array">
          [<span>🌱</span>,<span>🌱</span>,<span>🌱</span>].map(grow)
          <b>→ [<span>🌳</span>,<span>🌳</span>,<span>🌳</span>]</b>
        </code>
      );
    case "async":
      return (
        <code className="hd hd--async">
          await permit() <i className="hd__dots"><span>.</span><span>.</span><span>.</span></i> <b>✅</b>
        </code>
      );
    case "center":
      return <KickBox />;
    case "this":
      return <code className="hd hd--this">console.log(this) <b>// 🤷</b></code>;
    case "closure":
      return (
        <code className="hd hd--closure">
          {"() => { "}<span>🧠</span>{" }"} <b>// ще пам'ятаю</b>
        </code>
      );
    case "redux":
      return (
        <code className="hd hd--redux">
          <span>📨</span> → <span>⚙️</span> → <span>📦</span>
        </code>
      );
    case "regex":
      return (
        <code className="hd hd--regex">
          /^<span>[\w.-]+</span>@<span>\w+</span>\.\w{"{2,}"}$/
        </code>
      );
    case "props":
      return (
        <code className="hd hd--props">
          <span>🧑</span><i>🪣</i><span>🧑</span><i>🪣</i><span>🧑</span>
        </code>
      );
    case "context":
      return (
        <code className="hd hd--context">
          <span>📦</span><b>⇣⇣⇣</b><span>🎯</span>
        </code>
      );
    case "zindex":
      return (
        <code className="hd hd--zindex">
          z-index: <span>999999</span> <b>// 🫠</b>
        </code>
      );
    case "node":
      return (
        <code className="hd hd--node">
          <span>📦</span> node_modules <b>🕳️ 1.2 GB</b>
        </code>
      );
    default:
      return (
        <code className="hd hd--git">
          {"<<<<<<< HEAD"} <b>💓</b>
        </code>
      );
  }
};

const HardParts = () => {
  const { language } = useContext(ThemeContext);
  const ui = UI[language] || UI.ua;
  const [active, setActive] = useState(null);
  const [squish, setSquish] = useState(null);
  // подвійний клік: стікер надувається, лопається і за мить повертається
  const [popped, setPopped] = useState({}); // i -> "inflate" | "pop"
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const onPop = (i) => {
    if (popped[i]) return;
    setPopped((p) => ({ ...p, [i]: "inflate" }));
    playInflate();
    timers.current.push(setTimeout(() => { setPopped((p) => ({ ...p, [i]: "pop" })); playPop(); }, 260));
    timers.current.push(setTimeout(() => setPopped((p) => ({ ...p, [i]: "back" })), 1300));
    timers.current.push(setTimeout(() => setPopped((p) => { const n = { ...p }; delete n[i]; return n; }), 1900));
  };
  // на телефоні dblclick не спрацьовує — ловимо подвійний дотик вручну
  const lastTap = useRef({ i: -1, t: 0 });
  const onTap = (e, i) => {
    if (e.pointerType !== "touch") return;
    const now = performance.now();
    if (lastTap.current.i === i && now - lastTap.current.t < 380) {
      lastTap.current = { i: -1, t: 0 };
      onPop(i);
    } else lastTap.current = { i, t: now };
  };

  const onPick = (i) => {
    setActive(i);
    setSquish(i);
    playCrumple();
  };

  const rows = Array.from({ length: Math.ceil(NOTES.length / PER_ROW) }, (_, r) => NOTES.slice(r * PER_ROW, r * PER_ROW + PER_ROW));

  return (
    <section className="hard">
      <Reveal as="h2" className="hard__title">{ui.title}</Reveal>
      <Reveal as="p" className="hard__sub" delay={80}>{ui.sub}</Reveal>
      {rows.map((row, r) => (
        <ul key={r} className={`hard__row hard__row--${r}`}>
          {row.map((n, k) => {
            const i = r * PER_ROW + k;
            const [head, text] = n[language] || n.ua;
            return (
              <li
                key={n.kind}
                className={`hard__note hard__note--c${i % 5}${active === i ? " is-active" : ""}${squish === i ? " is-squish" : ""}${popped[i] ? ` is-${popped[i]}` : ""}`}
                style={{ "--tilt": `${((i * 37) % 7) - 3}deg`, zIndex: active === i ? 30 : 10 + k }}
                tabIndex={0}
                role="button"
                aria-pressed={active === i}
                onMouseEnter={() => playHover(i)}
                onClick={() => onPick(i)}
                onDoubleClick={() => onPop(i)}
                onPointerUp={(e) => onTap(e, i)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onPick(i))}
                onAnimationEnd={(e) => e.animationName === "hard-squish" && setSquish(null)}
              >
                <span className="hard__pin" aria-hidden="true" />
                {(popped[i] === "inflate" || popped[i] === "pop") && <span className={`hard__bubble is-${popped[i]}`} aria-hidden="true" />}
                {popped[i] === "pop" && (
                  <span className="hard__burst" aria-hidden="true">
                    <b className="hard__shock" />
                    {Array.from({ length: 26 }, (_, k) => (
                      <i
                        key={k}
                        className={k % 3 === 0 ? "is-drop" : ""}
                        style={{ "--a": `${k * (360 / 26) + ((k * 47) % 11)}deg`, "--d": `${90 + ((k * 53) % 90)}px`, "--s": `${0.6 + ((k * 29) % 9) / 10}`, "--t": `${0.5 + ((k * 17) % 5) / 10}s` }}
                      />
                    ))}
                  </span>
                )}
                <h3>{head}</h3>
                <Demo kind={n.kind} />
                <p>{text}</p>
              </li>
            );
          })}
        </ul>
      ))}
    </section>
  );
};

export default HardParts;
