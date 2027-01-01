/* eslint-disable react/prop-types */
import { useContext, useEffect, useState } from "react";
import { ThemeContext } from "../context/ThemeProvider";
import { playGiggle, playKnock, playOldDoor, playPop } from "../utils/sound";

// Двері для сторінок-помилок.
// wall: сторінки немає — двері відчиняються, а за ними цегляна стіна; якщо постукати ще, випаде цеглина і хтось визирне.
// stuck: сторінка не завантажилась — двері заклинило, вони лише трусяться.
const TEXT = {
  ua: {
    knock: "Постукати у двері",
    wall: ["", "Цегла справжня, перевірено.", "Ой. Там хтось є, і він теж шукає цю сторінку.", "Каже, що головна в інший бік."],
    stuck: ["", "Не піддаються.", "Плечем теж не виходить.", "Краще натисни «Спробувати ще раз»."],
  },
  ru: {
    knock: "Постучать в дверь",
    wall: ["", "Кирпич настоящий, проверено.", "Ой. Там кто-то есть, и он тоже ищет эту страницу.", "Говорит, что главная в другой стороне."],
    stuck: ["", "Не поддаётся.", "Плечом тоже не выходит.", "Лучше нажми «Попробовать ещё раз»."],
  },
  en: {
    knock: "Knock on the door",
    wall: ["", "Real bricks, we checked.", "Oh. Someone is in there, looking for this page too.", "They say the home page is the other way."],
    stuck: ["", "It won’t budge.", "A shoulder doesn’t help either.", "Better press “Try again”."],
  },
};

const ROWS = 12;
const bricks = [];
for (let r = 0; r < ROWS; r += 1) for (let c = -1; c < 5; c += 1) bricks.push([c * 40 + (r % 2 ? 20 : 0), 20 + r * 20, (r * 7 + c * 5 + 20) % 4]);
const TONES = ["#b9553b", "#c4644a", "#a94a33", "#bd5e40"];
const LOOSE = { x: 80, y: 120 }; // цеглина, що випадає

const TroubleDoor = ({ variant = "wall", sign = "404" }) => {
  const { language } = useContext(ThemeContext);
  const tx = TEXT[language] || TEXT.ua;
  const wall = variant === "wall";
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [hit, setHit] = useState(0); // кожен стук трусить двері наново

  // стіну видно й тому, хто нічого не натискає
  useEffect(() => {
    if (!wall) return undefined;
    const t = setTimeout(() => setOpen(true), 900);
    return () => clearTimeout(t);
  }, [wall]);

  const knock = () => {
    setHit((n) => n + 1);
    if (wall && !open) { playOldDoor(); setOpen(true); return; }
    const next = Math.min(step + 1, 3);
    if (wall && next === 2 && step === 1) playPop(); else if (wall && next === 3) playGiggle(0.5); else playKnock();
    setStep(next);
  };
  const hole = wall && step >= 2;

  return (
    <div className="trouble_door">
      <button type="button" className={`trouble_door__btn${open ? " is-open" : ""}`} onClick={knock} aria-label={tx.knock}>
        <svg key={hit} className={hit ? "is-hit" : undefined} viewBox="0 0 200 270" aria-hidden="true">
          <defs>
            <linearGradient id="tdWood" x1="0" x2="1"><stop offset="0" stopColor="#b88246" /><stop offset="1" stopColor="#7e5527" /></linearGradient>
            <clipPath id="tdArch"><path d="M22 260 V98 A78 78 0 0 1 178 98 V260Z" /></clipPath>
          </defs>
          <ellipse cx="100" cy="262" rx="96" ry="7" fill="#000" opacity=".16" />
          <path d="M10 262 V98 A90 90 0 0 1 190 98 V262Z" fill="#46301b" />
          <g clipPath="url(#tdArch)">
            <rect x="20" y="18" width="160" height="244" fill="#d9c7ae" />
            {bricks.map(([x, y, tone]) => (x === LOOSE.x && y === LOOSE.y ? null : <rect key={`${x}-${y}`} x={x + 1.5} y={y + 1.5} width="37" height="17" rx="2" fill={TONES[tone]} />))}
            {/* хтось за стіною */}
            <rect x={LOOSE.x} y={LOOSE.y} width="40" height="20" fill="#1c130c" />
            {hole && (
              <g className={`trouble_door__eyes${step >= 3 ? " is-aside" : ""}`}>
                <circle cx="92" cy="130" r="6.5" fill="#fff" /><circle cx="108" cy="130" r="6.5" fill="#fff" />
                <g className="trouble_door__pupils"><circle cx="92" cy="130" r="2.8" /><circle cx="108" cy="130" r="2.8" /></g>
              </g>
            )}
            <rect className={`trouble_door__loose${hole ? " is-out" : ""}`} x={LOOSE.x + 1.5} y={LOOSE.y + 1.5} width="37" height="17" rx="2" fill="#cf7154" />
          </g>
          <g className="trouble_door__leaf">
            <path d="M22 260 V98 A78 78 0 0 1 178 98 V260Z" fill="url(#tdWood)" stroke="#46301b" strokeWidth="3" />
            <path d="M44 112 A56 56 0 0 1 156 112 V150 H44Z M44 172 H156 V240 H44Z" fill="#46301b" opacity=".35" />
            <path d="M100 42 V150 M100 172 V240" stroke="#46301b" strokeWidth="2" opacity=".5" />
            <g className={`trouble_door__sign${!wall && step >= 2 ? " is-loose" : ""}`}>
              <rect x="56" y="82" width="88" height="38" rx="4" fill="#e8c860" stroke="#7a5a1a" strokeWidth="2" />
              <text x="100" y="110" fontSize="27" fontWeight="800" textAnchor="middle" fill="#3a2a10" fontFamily="Courier New, monospace">{sign}</text>
            </g>
            <circle cx="158" cy="164" r="6.5" fill="#e8c860" stroke="#7a5a1a" strokeWidth="2" />
          </g>
        </svg>
      </button>
      <p className="trouble_door__says" role="status">{(wall ? tx.wall : tx.stuck)[step]}</p>
    </div>
  );
};

export default TroubleDoor;
