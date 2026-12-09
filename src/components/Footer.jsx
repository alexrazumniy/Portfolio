import { useContext } from "react";
import { ThemeContext } from "./context/ThemeProvider";
import { contacts } from "../helpers/contacts";
import linkedin from "../assets/icons/linkedin_blue.svg";
import github from "../assets/icons/gitHub.svg";
import telegram from "../assets/icons/telegram.svg";
import email from "../assets/icons/email_white.svg";

// Вузький підвал: ім'я, компактні контакти, іконки соцмереж, рік.
const Footer = () => {
  const { t } = useContext(ThemeContext);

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

      </div>
    </footer>
  );
};

export default Footer;
