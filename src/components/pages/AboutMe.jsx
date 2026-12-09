import { useContext } from "react";
import { ThemeContext } from "../context/ThemeProvider";
import location_sign from "../../assets/icons/location_anim.svg";
import phone from "../../assets/icons/phone.svg";
import telegram_small from "../../assets/icons/telegram_small.svg";
import viber from "../../assets/icons/viber.svg";
import whatsapp from "../../assets/icons/whatsapp.svg";
import email from "../../assets/icons/email_black.svg";
import student_cap from "../../assets/icons/student_cap.svg";
import portfolio from "../../assets/icons/Portfolio.svg";
import my_photo from "../../assets/my_photo.webp";
import Reveal from "../Reveal.jsx";

const AboutMe = () => {
  const { currentTheme, t } = useContext(ThemeContext);

  return (
    <main className="section">
      <section className="about_hero">
        <Reveal className="about_hero__photo">
          <img fetchpriority="high" decoding="async" src={my_photo} alt={t("Alex Rozumniy")} width="320" height="320" />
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
                <img loading="lazy" decoding="async" className="contact_item_sign" src={portfolio} alt="portfolio" />
                <h2>{t("Experience")}</h2>
              </li>
              <h3>{t("Experience text")}</h3>
              <li className="personal_info__item flex">
                <img loading="lazy" decoding="async" className="contact_item_sign" src={student_cap} alt="student_cap" />
                <h2>{t("Education")}</h2>
              </li>
              <h3><b>Byte Education IT-school. 2022-2023</b></h3>
              <h3>{t("Learned")} HTML, CSS, SCSS, SASS, JavaScript, Canvas, Git, Node.js, AJAX, React, React devtools, React Router, Styled components, Redux, Vite, Webpack etc.</h3>
            </ul>
          </div>
          <div>
            <ul className="hard_skills">
              <h3 className="skills_header"><strong>{t("Ecology skills")}</strong></h3>
              <li className="hard_skills__item">{t("EIA")}</li>
              <li className="hard_skills__item">{t("Emission permits")}</li>
              <li className="hard_skills__item">{t("Env monitoring")}</li>
              <li className="hard_skills__item">{t("Waste management")}</li>
              <li className="hard_skills__item">{t("GIS & maps")}</li>
              <li className="hard_skills__item">{t("Env legislation")}</li>
            </ul>
          </div>
          {/* <h5 className="about_me_text">{t("I am interested in")}</h5> */}
          {/* <h5 className="about_me_text">{t("I am a team player")}</h5> */}
          {/* <h5 className="about_me_text">{t("Glad to be")}</h5> */}
        </div>
      {/* </div> */}
    </main>
  );
};

export default AboutMe;
