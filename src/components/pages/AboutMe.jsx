import { useContext } from "react";
import { ThemeContext } from "../context/ThemeProvider";
import location_sign from "../../assets/icons/location_anim.svg";
import phone from "../../assets/icons/phone.svg";
import telegram_small from "../../assets/icons/telegram_small.svg";
import viber from "../../assets/icons/viber.svg";
import whatsapp from "../../assets/icons/whatsapp.svg";
import email from "../../assets/icons/email_black.svg";
import my_photo from "../../assets/my_photo.webp";
import leaves from "../../assets/backgrounds/leaves.webp";
import leavesMobile from "../../assets/backgrounds/leaves-mobile.webp";
import PhotoBg from "../PhotoBg.jsx";
import Reveal from "../Reveal.jsx";
import { Link } from "react-router-dom";
import { playOldDoor } from "../utils/sound";

const AboutMe = () => {
  const { currentTheme, t } = useContext(ThemeContext);

  return (
    <main className="section photo_bg_host">
      <PhotoBg className="photo_bg--page" src={leaves} mobile={leavesMobile} eager />
      <section className="about_hero">
        <Reveal className="about_hero__photo">
          <img fetchpriority="high" decoding="async" src={my_photo} alt={t("Alex Rozumniy")} width="672" height="672" />
        </Reveal>
        <Reveal className="about_hero__text" delay={150}>
          <h1 className="about_hero__name">{t("Alex Rozumniy")}</h1>
          <p className="about_hero__role">{t("Home role")}</p>
          <p className="about_hero__bio">{t("About bio")}</p>
          <p className="about_hero__place">📍 {t("Kharkiv")}, {t("Ukraine")}</p>
        </Reveal>
      </section>
      {/* <div className="container flex"> */}
        <div className="about_me flex">
          <div className="profile">
            <ul className="personal_info">
              <li className="personal_info__item flex">
                <h2>{t("Experience")}</h2>
              </li>
              <ul className="exp_list">
                {["Exp 1", "Exp 2", "Exp 3", "Exp 4", "Exp 5", "Exp 6"].map((k) => <li key={k}>{t(k)}</li>)}
              </ul>
              {/* IT-освіта тепер у «Моєму темному IT-минулому» (Вебпроєкти) */}
            </ul>
          </div>
          <div>
            <ul className="hard_skills">
              <h3 className="skills_header"><strong>{t("Ecology skills")}</strong></h3>
              <li className="hard_skills__item">{t("EIA")}</li>
              <li className="hard_skills__item">{t("Emission permits")}</li>
              <li className="hard_skills__item">{t("Env monitoring")}</li>
              <li className="hard_skills__item">{t("Emission calc")}</li>
              <li className="hard_skills__item">{t("Dispersion calc")}</li>
              <li className="hard_skills__item">{t("Waste management")}</li>
              <li className="hard_skills__item">{t("GIS & maps")}</li>
              <li className="hard_skills__item">{t("Env legislation")}</li>
            </ul>
          </div>
          <Link to="/portfolio" className="about_it" onClick={playOldDoor}>
            <span className="about_it__code" aria-hidden="true">{"</>"}</span>
            <span className="about_it__text">{"<b>"}{t("IT past")}{"...</b>"}</span>
          </Link>
          {/* <h5 className="about_me_text">{t("I am interested in")}</h5> */}
          {/* <h5 className="about_me_text">{t("I am a team player")}</h5> */}
          {/* <h5 className="about_me_text">{t("Glad to be")}</h5> */}
        </div>
      {/* </div> */}
    </main>
  );
};

export default AboutMe;
