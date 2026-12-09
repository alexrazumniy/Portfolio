import { useContext } from "react";
import { NavLink } from "react-router-dom";
import { ThemeContext } from "./context/ThemeProvider";
import { contacts } from "../helpers/contacts";
import linkedin from "../assets/icons/linkedin_blue.svg";
import github from "../assets/icons/gitHub.svg";
import telegram from "../assets/icons/telegram.svg";
import email from "../assets/icons/email_white.svg";

const nav = [
  { to: "/", label: "Home" },
  { to: "/eco_projects", label: "Eco projects" },
  { to: "/services", label: "Services" },
  { to: "/about_me", label: "About me" },
  { to: "/portfolio", label: "Projects" },
  { to: "/contact_me", label: "Contact me" },
];

const Footer = () => {
  const { t } = useContext(ThemeContext);

  return (
    <footer className="site_footer">
      <div className="site_footer__grid">
        <div>
          <p className="site_footer__name">{t("Alex Rozumniy")}</p>
          <p className="site_footer__role">{t("Home role")}</p>
          <p className="site_footer__place">{t("Kharkiv")}, {t("Ukraine")}</p>
        </div>

        <nav aria-label={t("Navigation")}>
          <p className="site_footer__heading">{t("Navigation")}</p>
          <ul className="site_footer__links">
            {nav.map(({ to, label }) => (
              <li key={to}>
                <NavLink to={to} end={to === "/"}>{t(label)}</NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="site_footer__heading">{t("Contacts")}</p>
          <ul className="site_footer__links">
            <li><a href={contacts.phoneHref}>{contacts.phone}</a></li>
            <li><a href={`mailto:${contacts.email}`}>{contacts.email}</a></li>
            <li><a href={contacts.telegramHref} target="_blank" rel="noreferrer">Telegram {contacts.telegram}</a></li>
          </ul>
          <ul className="site_footer__social">
            <li><a href={contacts.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><img src={linkedin} alt="" /></a></li>
            <li><a href={contacts.github} target="_blank" rel="noreferrer" aria-label="GitHub"><img src={github} alt="" /></a></li>
            <li><a href={contacts.telegramHref} target="_blank" rel="noreferrer" aria-label="Telegram"><img src={telegram} alt="" /></a></li>
            <li><a href={`mailto:${contacts.email}`} aria-label="Email"><img src={email} alt="" /></a></li>
          </ul>
        </div>
      </div>
      <p className="site_footer__copy">© {new Date().getFullYear()} {t("Alex Rozumniy")}. {t("Footer copy")}</p>
    </footer>
  );
};

export default Footer;
