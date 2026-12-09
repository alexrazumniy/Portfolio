import { useContext } from "react";
import { ThemeContext } from "./context/ThemeProvider.jsx";
import Reveal from "./Reveal";

// «Що давалося найважче» — жартівливі стікери з міні-анімаціями при наведенні
const T = {
  ua: {
    title: "Що давалося найважче",
    sub: "Чесно, з усмішкою. Наведіть на стікер.",
    notes: [
      { kind: "array", head: "Масиви та їхні методи", text: "map, filter, reduce… З третього разу reduce таки склався в одне ціле." },
      { kind: "async", head: "Асинхронність", text: "await — це як чекати на дозвіл: відповідь прийде, але не одразу." },
      { kind: "center", head: "Div по центру", text: "Вертикально. З п'ятої спроби. Дякую, flexbox." },
      { kind: "this", head: "Що таке this", text: "Залежить від того, хто питає. Досі трохи підозрюю його." },
    ],
  },
  en: {
    title: "What was hardest to learn",
    sub: "Honestly, with a smile. Hover over a sticky note.",
    notes: [
      { kind: "array", head: "Arrays and their methods", text: "map, filter, reduce… On the third try reduce finally added up." },
      { kind: "async", head: "Asynchrony", text: "await is like waiting for a permit: the answer comes, just not right away." },
      { kind: "center", head: "Centering a div", text: "Vertically. On the fifth attempt. Thank you, flexbox." },
      { kind: "this", head: "What is this", text: "Depends on who's asking. Still a bit suspicious of it." },
    ],
  },
  ru: {
    title: "Что давалось сложнее всего",
    sub: "Честно, с улыбкой. Наведите на стикер.",
    notes: [
      { kind: "array", head: "Массивы и их методы", text: "map, filter, reduce… С третьего раза reduce всё-таки сложился в одно целое." },
      { kind: "async", head: "Асинхронность", text: "await — это как ждать разрешение: ответ придёт, но не сразу." },
      { kind: "center", head: "Div по центру", text: "Вертикально. С пятой попытки. Спасибо, flexbox." },
      { kind: "this", head: "Что такое this", text: "Зависит от того, кто спрашивает. До сих пор немного его подозреваю." },
    ],
  },
};

// маленькі «демо» на кожному стікері
const Demo = ({ kind }) => {
  if (kind === "array")
    return (
      <code className="hard__demo hard__demo--array" aria-hidden="true">
        [<span>🌱</span>,<span>🌱</span>,<span>🌱</span>].map(grow)
        <b> → [<span>🌳</span>,<span>🌳</span>,<span>🌳</span>]</b>
      </code>
    );
  if (kind === "async")
    return (
      <code className="hard__demo hard__demo--async" aria-hidden="true">
        await permit() <i className="hard__dots"><span>.</span><span>.</span><span>.</span></i> <b>✅</b>
      </code>
    );
  if (kind === "center")
    return (
      <span className="hard__demo hard__demo--center" aria-hidden="true">
        <span className="hard__box" />
      </span>
    );
  return (
    <code className="hard__demo hard__demo--this" aria-hidden="true">
      console.log(this) <b>// 🤷</b>
    </code>
  );
};

const HardParts = () => {
  const { language } = useContext(ThemeContext);
  const c = T[language] || T.ua;

  return (
    <section className="hard">
      <Reveal as="h2" className="hard__title">{c.title}</Reveal>
      <Reveal as="p" className="hard__sub" delay={80}>{c.sub}</Reveal>
      <ul className="hard__notes">
        {c.notes.map((n, i) => (
          <Reveal as="li" key={n.kind} className={`hard__note hard__note--${i}`} delay={i * 120}>
            <h3>{n.head}</h3>
            <Demo kind={n.kind} />
            <p>{n.text}</p>
          </Reveal>
        ))}
      </ul>
    </section>
  );
};

export default HardParts;
