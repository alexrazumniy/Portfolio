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

// «Що давалося найважче» — два ряди стікерів внахльост.
// Наведення: стікер піднімається і показує, що ви на ньому.
// Клік: стікер «жмакається» і стає активним, його міні-демо грає.
const NOTES = [
  // ряд 1
  { kind: "array", ua: ["Масиви та їхні методи", "map, filter, reduce… З третього разу reduce таки склався в одне ціле."], en: ["Arrays and their methods", "map, filter, reduce… On the third try reduce finally added up."], ru: ["Массивы и их методы", "map, filter, reduce… С третьего раза reduce всё-таки сложился."] },
  { kind: "async", ua: ["Асинхронність", "await — як чекати на дозвіл: відповідь прийде, але не одразу."], en: ["Asynchrony", "await is like waiting for a permit: the answer comes, just not right away."], ru: ["Асинхронность", "await — как ждать разрешение: ответ придёт, но не сразу."] },
  { kind: "center", ua: ["Div по центру", "Вертикально. З п'ятої спроби. Дякую, flexbox."], en: ["Centering a div", "Vertically. On the fifth attempt. Thank you, flexbox."], ru: ["Div по центру", "Вертикально. С пятой попытки. Спасибо, flexbox."] },
  { kind: "this", ua: ["Що таке this", "Залежить від того, хто питає. Досі трохи підозрюю його."], en: ["What is this", "Depends on who's asking. Still a bit suspicious of it."], ru: ["Что такое this", "Зависит от того, кто спрашивает. До сих пор его подозреваю."] },
  { kind: "closure", ua: ["Замикання", "Функція пам'ятає те, що всі інші вже давно забули."], en: ["Closures", "A function remembers what everyone else forgot long ago."], ru: ["Замыкания", "Функция помнит то, что все остальные давно забыли."] },
  // ряд 2
  { kind: "redux", ua: ["Redux", "action → reducer → store. Три файли, щоб змінити одну галочку."], en: ["Redux", "action → reducer → store. Three files to flip one checkbox."], ru: ["Redux", "action → reducer → store. Три файла, чтобы поменять одну галочку."] },
  { kind: "regex", ua: ["Регулярні вирази", "Пишеш — працює. Читаєш через тиждень — схоже на лайку."], en: ["Regular expressions", "You write it — it works. A week later it reads like swearing."], ru: ["Регулярные выражения", "Пишешь — работает. Читаешь через неделю — похоже на ругательство."] },
  { kind: "props", ua: ["Пропси", "Передаєш дані вниз, як відра по ланцюжку. Головне — не розлити."], en: ["Props", "Passing data down like buckets in a chain. Just don't spill."], ru: ["Пропсы", "Передаёшь данные вниз, как вёдра по цепочке. Главное — не разлить."] },
  { kind: "context", ua: ["Context", "Коли пропси пройшли п'ять рівнів — час для Context."], en: ["Context", "When props have gone five levels deep, it's Context time."], ru: ["Context", "Когда пропсы прошли пять уровней — время для Context."] },
  { kind: "git", ua: ["Git merge", "<<<<<<< HEAD — момент, коли серце на секунду зупиняється."], en: ["Git merge", "<<<<<<< HEAD — the moment your heart skips a beat."], ru: ["Git merge", "<<<<<<< HEAD — момент, когда сердце на секунду замирает."] },
];

const UI = {
  ua: { title: "Що давалося найважче", sub: "Чесно, з усмішкою. Наведіть на стікер, клацніть — і пожмакайте." },
  en: { title: "What was hardest to learn", sub: "Honestly, with a smile. Hover over a sticky note, click to squish it." },
  ru: { title: "Что давалось сложнее всего", sub: "Честно, с улыбкой. Наведите на стикер, кликните — и помните его." },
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
    timers.current.push(setTimeout(() => { setPopped((p) => ({ ...p, [i]: "pop" })); playPop(); }, 420));
    timers.current.push(setTimeout(() => setPopped((p) => { const n = { ...p }; delete n[i]; return n; }), 2600));
  };

  const onPick = (i) => {
    setActive(i);
    setSquish(i);
    playCrumple();
  };

  const rows = [NOTES.slice(0, 5), NOTES.slice(5)];

  return (
    <section className="hard">
      <Reveal as="h2" className="hard__title">{ui.title}</Reveal>
      <Reveal as="p" className="hard__sub" delay={80}>{ui.sub}</Reveal>
      {rows.map((row, r) => (
        <ul key={r} className={`hard__row hard__row--${r}`}>
          {row.map((n, k) => {
            const i = r * 5 + k;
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
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onPick(i))}
                onAnimationEnd={(e) => e.animationName === "hard-squish" && setSquish(null)}
              >
                <span className="hard__pin" aria-hidden="true" />
                {popped[i] === "pop" && (
                  <span className="hard__burst" aria-hidden="true">
                    {Array.from({ length: 10 }, (_, k) => <i key={k} style={{ "--a": `${k * 36}deg` }} />)}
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
