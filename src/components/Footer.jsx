import { useContext, useEffect, useRef } from "react";
import { ThemeContext } from "./context/ThemeProvider";
import { NavLink } from "react-router-dom";
import { contacts } from "../helpers/contacts";

// Іконки — вбудовані SVG у фірмових кольорах, щоб гарантовано відображались
const ICONS = {
  telegram: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#2aa3df" /><path d="M5.4 11.7 17.3 7.1c.6-.2 1.1.1.9.9l-2 9.5c-.1.6-.6.8-1.1.5l-3-2.2-1.5 1.4c-.2.2-.4.3-.7.3l.2-3.1 5.6-5.1c.2-.2 0-.3-.4-.1l-6.9 4.4-3-.9c-.6-.2-.6-.6.1-.9Z" fill="#fff" /></svg>
  ),
  viber: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#7360f2" /><path d="M12 5.2c-3.9 0-6.3 1.9-6.3 5.6 0 2.3.8 3.7 2.1 4.5v2.6l2.3-1.9c.6.1 1.2.2 1.9.2 3.9 0 6.3-1.9 6.3-5.4S15.9 5.2 12 5.2Z" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" /><path d="M10 8.6c.3-.2.7-.1.9.2l.6 1c.2.3.1.7-.2.9l-.3.2c.3.8.9 1.4 1.7 1.7l.2-.3c.2-.3.6-.4.9-.2l1 .6c.3.2.4.6.2.9-.4.7-1.1 1-1.8.8-1.9-.6-3.3-2-3.9-3.9-.2-.7.1-1.4.7-1.9Z" fill="#fff" /></svg>
  ),
  whatsapp: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#25d366" /><path d="M6.2 17.8l.9-3.1A5.9 5.9 0 1 1 9.4 17l-3.2.8Z" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" /><path d="M10 9.1c.2-.2.5-.2.7 0l.6 1.1c.1.2.1.5-.1.7l-.3.3c.4.8 1 1.4 1.8 1.8l.3-.3c.2-.2.5-.2.7-.1l1.1.6c.2.1.3.5.1.7-.5.7-1.2.9-1.9.7-1.6-.6-2.8-1.8-3.4-3.4-.2-.7 0-1.4.4-2.1Z" fill="#fff" /></svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#0a66c2" /><path d="M7.2 10h2.1v7H7.2zM8.3 6.6a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4ZM10.8 10h2v1c.3-.6 1.1-1.2 2.2-1.2 2.2 0 2.6 1.4 2.6 3.3V17h-2.1v-3.4c0-.8 0-1.9-1.2-1.9s-1.4.9-1.4 1.8V17h-2.1z" fill="#fff" /></svg>
  ),
  github: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#24292f" /><path d="M12 5.5a6.5 6.5 0 0 0-2.1 12.7c.3.1.4-.1.4-.3v-1.1c-1.8.4-2.2-.8-2.2-.8-.3-.8-.7-1-.7-1-.6-.4 0-.4 0-.4.7.1 1 .7 1 .7.6 1 1.5.7 1.9.5.1-.4.2-.7.4-.9-1.4-.2-3-.7-3-3.2 0-.7.3-1.3.7-1.7-.1-.2-.3-.8.1-1.7 0 0 .5-.2 1.8.7a6 6 0 0 1 3.2 0c1.2-.8 1.8-.7 1.8-.7.3.9.1 1.5.1 1.7.4.4.7 1 .7 1.7 0 2.5-1.5 3-3 3.2.2.2.4.6.4 1.2v1.8c0 .2.1.4.5.3A6.5 6.5 0 0 0 12 5.5Z" fill="#fff" /></svg>
  ),
  mail: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#ea4335" /><rect x="6.2" y="8" width="11.6" height="8.4" rx="1.2" fill="none" stroke="#fff" strokeWidth="1.4" /><path d="m6.6 8.6 5.4 4.2 5.4-4.2" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" /></svg>
  ),
};

// Напівпрозорий підвал: плавно проявляється, коли сторінку докручено донизу
const Footer = () => {
  const { t } = useContext(ThemeContext);
  const ref = useRef(null);
  const digits = contacts.phoneHref.replace(/\D/g, "");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const upd = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const h = el.offsetHeight || 120;
        document.documentElement.style.setProperty("--footer-h", `${h}px`);
        const dist = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
        // повністю видно біля самого низу, плавно зникає в межах ~1.5 висоти підвалу
        const p = Math.max(0, Math.min(1, 1 - (dist - h * 0.2) / (h * 1.5)));
        el.style.opacity = String(p);
        el.style.transform = `translateY(${(1 - p) * 26}px)`;
        el.classList.toggle("is-on", p > 0.15);
        // поки підвал помітний — плаваючі кнопки ховаються
        document.body.classList.toggle("footer-in", p > 0.3);
      });
    };
    upd();
    window.addEventListener("scroll", upd, { passive: true });
    window.addEventListener("resize", upd);
    const ro = "ResizeObserver" in window ? new ResizeObserver(upd) : null;
    ro && ro.observe(document.body);
    return () => {
      window.removeEventListener("scroll", upd);
      window.removeEventListener("resize", upd);
      ro && ro.disconnect();
      cancelAnimationFrame(raf);
      document.body.classList.remove("footer-in");
      document.documentElement.style.removeProperty("--footer-h");
    };
  }, []);

  const nav = [
    ["/", "Home", true],
    ["/eco_projects", "Eco projects"],
    ["/services", "Services"],
    ["/about_me", "About me"],
    ["/portfolio", "Projects"],
    ["/contact_me", "Contact me"],
  ];

  const links = [
    { key: "telegram", href: contacts.telegramHref, label: `Telegram ${contacts.telegram}`, ext: true },
    { key: "viber", href: `viber://chat?number=%2B${digits}`, label: "Viber" },
    { key: "whatsapp", href: `https://wa.me/${digits}`, label: "WhatsApp", ext: true },
    { key: "linkedin", href: contacts.linkedin, label: "LinkedIn", ext: true },
    { key: "github", href: contacts.github, label: "GitHub", ext: true },
    { key: "mail", href: `mailto:${contacts.email}`, label: "Email" },
  ];

  return (
    <footer className="site_footer" ref={ref}>
      <div className="site_footer__inner">
        <div className="site_footer__col site_footer__col--brand">
          <b className="site_footer__name">{t("Alex Rozumniy")}</b>
          <p className="site_footer__about">{t("Footer about")}</p>
          <span className="site_footer__place">{t("Kharkiv")}, {t("Ukraine")}</span>
        </div>

        <nav className="site_footer__col" aria-label={t("Navigation")}>
          <h4 className="site_footer__title">{t("Navigation")}</h4>
          <ul className="site_footer__list">
            {nav.map(([to, label, end]) => (
              <li key={to}><NavLink to={to} end={end}>{t(label)}</NavLink></li>
            ))}
          </ul>
        </nav>

        <div className="site_footer__col">
          <h4 className="site_footer__title">{t("Contacts")}</h4>
          <ul className="site_footer__list">
            <li><a href={contacts.phoneHref}>{contacts.phone}</a></li>
            <li><a href={`mailto:${contacts.email}`}>{contacts.email}</a></li>
            <li><a href={contacts.telegramHref} target="_blank" rel="noreferrer">{contacts.telegram}</a></li>
          </ul>
        </div>

        <div className="site_footer__col">
          <h4 className="site_footer__title">{t("Social")}</h4>
          <ul className="site_footer__social">
            {links.map((l) => (
              <li key={l.key}>
                <a href={l.href} aria-label={l.label} title={l.label} {...(l.ext ? { target: "_blank", rel: "noreferrer" } : {})}>
                  {ICONS[l.key]}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <p className="site_footer__copy">© {new Date().getFullYear()} {t("Alex Rozumniy")}</p>
      </div>
    </footer>
  );
};

export default Footer;
