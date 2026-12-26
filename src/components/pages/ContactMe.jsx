import { useContext } from "react";
import { ThemeContext } from "../context/ThemeProvider";
import ContactForm from "../ContactForm";
import sea from "../../assets/backgrounds/sea.webp";
import seaMobile from "../../assets/backgrounds/sea-mobile.webp";
import PhotoBg from "../PhotoBg.jsx";
import Reveal from "../Reveal";
import { contacts } from "../../helpers/contacts";

import location_sign from "../../assets/icons/location.svg";
import phone from "../../assets/icons/phone.svg";
import telegram_small from "../../assets/icons/telegram_small.svg";
import viber from "../../assets/icons/viber.svg";
import whatsapp from "../../assets/icons/whatsapp.svg";
import email from "../../assets/icons/email_black.svg";
import linkedin from "../../assets/icons/linkedin_in.svg";

const digits = contacts.phoneHref.replace(/\D/g, "");

const ContactMe = () => {
  const { t } = useContext(ThemeContext);

  return (
    <main className="contact_page_new photo_bg_host">
      <PhotoBg className="photo_bg--page" src={sea} mobile={seaMobile} eager />
      <Reveal as="h1" className="contact_page_new__title">{t("Contact title")}</Reveal>
      <Reveal as="p" className="contact_page_new__intro" delay={100}>{t("Contact intro")}</Reveal>

      <div className="contact_page_new__grid">
        <Reveal className="contact_card" delay={150}>
          <h2 className="contact_card__title">{t("Contacts")}</h2>
          <ul className="contact_card__list">
            <li>
              <img loading="lazy" decoding="async" src={location_sign} alt="" />
              <span>{t("Kharkiv")}, {t("Ukraine")}</span>
            </li>
            <li>
              <img loading="lazy" decoding="async" src={phone} alt="" />
              <a href={contacts.phoneHref}>{contacts.phone}</a>
              <span className="contact_card__apps">
                <a href={`viber://chat?number=%2B${digits}`} title="Viber"><img decoding="async" src={viber} alt="Viber" /></a>
                <a href={`https://wa.me/${digits}`} target="_blank" rel="noreferrer" title="WhatsApp"><img decoding="async" src={whatsapp} alt="WhatsApp" /></a>
              </span>
            </li>
            <li>
              <img loading="lazy" decoding="async" src={telegram_small} alt="" />
              <a href={contacts.telegramHref} target="_blank" rel="noreferrer">{contacts.telegram}</a>
            </li>
            <li>
              <img loading="lazy" decoding="async" src={email} alt="" />
              <a href={`mailto:${contacts.email}`}>{contacts.email}</a>
            </li>
            <li>
              <img decoding="async" src={linkedin} alt="" />
              <a href={contacts.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            </li>
          </ul>
        </Reveal>

        <Reveal delay={300}>
          <ContactForm />
        </Reveal>
      </div>
    </main>
  );
};

export default ContactMe;
