import { useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ThemeContext } from "../context/ThemeProvider";
import { contacts } from "../../helpers/contacts";
import { playKnock } from "../utils/sound";

// Значок Telegram знизу ліворуч: на кожній сторінці плавно з'являється через 2 с після завантаження.
// Поки що — посилання на Telegram (згодом тут буде бот).
const TEXT = { ua: "Постукати в телегу", ru: "Постучать в телегу", en: "Knock on Telegram" };

const Cart = () => (
  <svg className="tgcart__svg" viewBox="-12 -12 24 24" aria-hidden="true">
    <circle r="11" fill="#2aa3df" stroke="#fff" strokeWidth="1.2" />
    <path d="M-6 0.4 6.3 -4.6c.6-.2 1.1.1.9.9L5.1 4.9c-.1.6-.6.8-1.1.5L1 3.2-.6 4.7c-.2.2-.4.3-.7.3l.2-3.1 5.6-5.1c.2-.2-.1-.3-.4-.1L-2.8 1.2-5.8.3c-.6-.2-.6-.6 0-.8Z" fill="#fff" />
  </svg>
);

const TgCart = () => {
  const { language } = useContext(ThemeContext);
  const { pathname } = useLocation();
  const [show, setShow] = useState(false);

  useEffect(() => {
    // на будь-якій сторінці значок з'являється через 2 с після завантаження
    setShow(false);
    const t = setTimeout(() => setShow(true), 2000);
    return () => clearTimeout(t);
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
      title={text}
      onClick={playKnock}
    >
      <Cart />
    </a>
  );
};

export default TgCart;
