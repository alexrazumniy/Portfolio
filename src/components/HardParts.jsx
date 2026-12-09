import { useContext, useEffect, useRef, useState } from "react";
import { ThemeContext } from "./context/ThemeProvider.jsx";
import Reveal from "./Reveal";
import { playHover, playCrumple, playKick } from "./utils/sound.jsx";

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
    if (dist > 34 || now - s.last < 260) return;
    s.last = now;
    // напрямок від курсора + трохи випадковості
    const ang = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.6;
    const power = 70 + Math.random() * 50;
    const ar = a.getBoundingClientRect();
    const maxX = ar.width / 2 - 12, maxY = ar.height / 2 + 14;
    let nx = s.x + Math.cos(ang) * power;
    let ny = s.y + Math.sin(ang) * power * 0.7;
    // відскок від країв стікера
    if (nx > maxX) nx = maxX - (nx - maxX) * 0.5;
    if (nx < -maxX) nx = -maxX - (nx + maxX) * 0.5;
    if (ny > maxY) ny = maxY - (ny - maxY) * 0.5;
    if (ny < -maxY) ny = -maxY - (ny + maxY) * 0.5;
    s.x = Math.max(-maxX, Math.min(maxX, nx));
    s.y = Math.max(-maxY, Math.min(maxY, ny));
    s.r += (Math.cos(ang) >= 0 ? 1 : -1) * (180 + Math.random() * 270);
    place(s.x, s.y, s.r, 520, "cubic-bezier(0.2, 1.5, 0.4, 1)");
    playKick();
    clearTimeout(s.timer);
    s.timer = setTimeout(() => {
      s.x = 0; s.y = 0; s.r = Math.round(s.r / 360) * 360;
      place(0, 0, s.r, 900, "cubic-bezier(0.34, 1.56, 0.64, 1)");
    }, 1600);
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
                className={`hard__note hard__note--c${i % 5}${active === i ? " is-active" : ""}${squish === i ? " is-squish" : ""}`}
                style={{ "--tilt": `${((i * 37) % 7) - 3}deg`, zIndex: active === i ? 30 : 10 + k }}
                tabIndex={0}
                role="button"
                aria-pressed={active === i}
                onMouseEnter={() => playHover(i)}
                onClick={() => onPick(i)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onPick(i))}
                onAnimationEnd={(e) => e.animationName === "hard-squish" && setSquish(null)}
              >
                <span className="hard__pin" aria-hidden="true" />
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
