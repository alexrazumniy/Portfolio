import { useContext } from "react";
import { playClick } from "./utils/sound.jsx";
import { ThemeContext } from "./context/ThemeProvider";
import { contacts } from "../helpers/contacts";
import linkedin from "../assets/icons/linkedin_blue.svg";
import github from "../assets/icons/gitHub.svg";
import telegram from "../assets/icons/telegram.svg";
import email from "../assets/icons/email_white.svg";

// Вузький підвал: ім'я, компактні контакти, іконки соцмереж, рік.
const Footer = () => {
  const { t, language } = useContext(ThemeContext);
  const up = { ua: "Вгору", en: "Top", ru: "Наверх" }[(language || "ua").slice(0, 2)] || "Вгору";

  return (
    <footer className="site_footer">
      <div className="site_footer__row">
        <p className="site_footer__brand">
          <span className="site_footer__name">{t("Alex Rozumniy")}</span>
          <span className="site_footer__place">{t("Kharkiv")}, {t("Ukraine")}</span>
        </p>

        <ul className="site_footer__contacts" aria-label={t("Contacts")}>
          <li><a href={contacts.phoneHref}>{contacts.phone}</a></li>
          <li><a href={`mailto:${contacts.email}`}>{contacts.email}</a></li>
        </ul>

        <ul className="site_footer__social">
          <li><a href={contacts.telegramHref} target="_blank" rel="noreferrer" aria-label="Telegram" title={`Telegram ${contacts.telegram}`}><img loading="lazy" decoding="async" src={telegram} alt="" /></a></li>
          <li><a href={contacts.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><img loading="lazy" decoding="async" src={linkedin} alt="" /></a></li>
          <li><a href={contacts.github} target="_blank" rel="noreferrer" aria-label="GitHub"><img loading="lazy" decoding="async" src={github} alt="" /></a></li>
          <li><a href={`mailto:${contacts.email}`} aria-label="Email"><img loading="lazy" decoding="async" src={email} alt="" /></a></li>
        </ul>

        <p className="site_footer__copy">© {new Date().getFullYear()}</p>

        <button
          type="button"
          className="site_footer__up"
          onClick={() => {
            playClick();
            const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 19V5" /><path d="M5 12l7-7 7 7" />
          </svg>
          {up}
        </button>
      </div>
    </footer>
  );
};

export default Footer;
