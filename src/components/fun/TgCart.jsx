import { useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ThemeContext } from "../context/ThemeProvider";
import { contacts } from "../../helpers/contacts";
import { playKnock } from "../utils/sound";

// Значок Telegram знизу ліворуч: на кожній сторінці плавно з'являється через 2 с після завантаження.
// Поки що — посилання на Telegram (згодом тут буде бот).
const TEXT = { ua: "Постукати в телегу", ru: "Постучать в телегу", en: "Knock on Telegram" };

// білий паперовий літачок у блакитній рельєфній кнопці
const Cart = () => (
  <svg className="tgcart__svg" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M2.6 11.2 20.4 4.3c.9-.3 1.6.2 1.3 1.4l-3 14.2c-.2.9-.8 1.2-1.6.7l-4.5-3.3-2.2 2.1c-.2.2-.5.4-.9.4l.3-4.6 8.4-7.6c.4-.3-.1-.5-.6-.2L7.3 13.9l-4.5-1.4c-1-.3-1-1 .1-1.3Z" fill="#fff" />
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

  if (pathname === "/contact_me") return null; // там Telegram уже є в картці
  const text = TEXT[language] || TEXT.ua;
  return (
    <a
      className={`tgcart${show ? " tgcart--in" : ""}${(["/portfolio", "/obid", "/games"].includes(pathname) || pathname.startsWith("/game/")) ? " tgcart--past" : ""}`}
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
