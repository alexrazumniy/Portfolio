import { useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ThemeContext } from "../context/ThemeProvider";
import { contacts } from "../../helpers/contacts";
import { playKnock } from "../utils/sound";

// «Постукати в телегу»: на кожній сторінці, коли догорнули до кінця (~75%), знизу ліворуч
// під'їжджає сільська телега зі значком Telegram. Поки що — посилання на Telegram (згодом тут буде бот).
const TEXT = { ua: "Постукати в телегу", ru: "Постучать в телегу", en: "Knock on Telegram" };

const Cart = () => (
  <svg className="tgcart__svg" viewBox="0 -6 120 76" aria-hidden="true">
    {/* голоблі */}
    <path d="M86 40 L116 30" className="tgcart__wood" strokeWidth="3.4" />
    <path d="M86 46 L116 38" className="tgcart__wood" strokeWidth="3.4" />
    {/* кузов з дошок */}
    <path d="M10 22 H90 L86 48 H14 Z" className="tgcart__box" />
    <path d="M12 31 H88 M13 39.5 H87" className="tgcart__plank" />
    <path d="M30 22 V48 M70 22 V48" className="tgcart__plank" />
    {/* значок Telegram на борту */}
    <g transform="translate(50 18) scale(2)">
      <circle r="11" fill="#2aa3df" stroke="#fff" strokeWidth="1.6" />
      <path d="M-6 0.4 6.3 -4.6c.6-.2 1.1.1.9.9L5.1 4.9c-.1.6-.6.8-1.1.5L1 3.2-.6 4.7c-.2.2-.4.3-.7.3l.2-3.1 5.6-5.1c.2-.2-.1-.3-.4-.1L-2.8 1.2-5.8.3c-.6-.2-.6-.6 0-.8Z" fill="#fff" />
    </g>
    {/* колеса зі спицями */}
    {[28, 72].map((cx) => (
      <g key={cx} className="tgcart__wheel" style={{ transformOrigin: `${cx}px 52px` }}>
        <circle cx={cx} cy="52" r="14" className="tgcart__rim" />
        <circle cx={cx} cy="52" r="2.6" className="tgcart__hub" />
        {[0, 45, 90, 135].map((a) => <path key={a} d={`M${cx - 13} 52 H${cx + 13}`} transform={`rotate(${a} ${cx} 52)`} className="tgcart__spoke" />)}
      </g>
    ))}
  </svg>
);

const TgCart = () => {
  const { language } = useContext(ThemeContext);
  const { pathname } = useLocation();
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(false);
    const check = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setShow(max < 80 || window.scrollY / max >= 0.75);
    };
    const t = setTimeout(check, 1200); // коротка сторінка — під'їжджає сама
    window.addEventListener("scroll", check, { passive: true });
    return () => { clearTimeout(t); window.removeEventListener("scroll", check); };
  }, [pathname]);

  const text = TEXT[language] || TEXT.ua;
  return (
    <a
      className={`tgcart${show ? " tgcart--in" : ""}`}
      href={contacts.telegramHref}
      target="_blank"
      rel="noreferrer"
      tabIndex={show ? 0 : -1}
      aria-label={text}
      onClick={playKnock}
    >
      <Cart />
      <span className="tgcart__label">{text}</span>
    </a>
  );
};

export default TgCart;
