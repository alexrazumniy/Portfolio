import { useContext } from "react";
import { ThemeContext } from "../context/ThemeProvider";
import my_photo from "../../assets/my_photo.webp";
import leaves from "../../assets/backgrounds/leaves.webp";
import leavesMobile from "../../assets/backgrounds/leaves-mobile.webp";
import PhotoBg from "../PhotoBg.jsx";
import Reveal from "../Reveal.jsx";
import { Link } from "react-router-dom";
import { playOldDoor } from "../utils/sound";

const AboutMe = () => {
  const { t } = useContext(ThemeContext);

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
      <div className="about_me flex">
        {/* «Досвід» і «Екологічна експертиза» повторювали одне одного — тепер це один список */}
        <div className="profile">
          <h2>{t("Experience and expertise")}</h2>
          <ul className="exp_list">
            {["Exp 1", "Exp 2", "Exp 3", "Exp 4", "Exp 5", "Waste management", "Env legislation", "Exp 6"].map((k) => <li key={k}>{t(k)}</li>)}
          </ul>
        </div>
        <Link to="/portfolio" className="about_it" onClick={playOldDoor}>
          <span className="about_it__code" aria-hidden="true">{"</>"}</span>
          <span className="about_it__text">{"<b>"}{t("IT past")}{"...</b>"}</span>
        </Link>
      </div>
    </main>
  );
};

export default AboutMe;
