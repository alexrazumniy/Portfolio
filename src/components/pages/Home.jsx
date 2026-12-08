import { useContext } from "react";
import { Link } from "react-router-dom";
import { ThemeContext } from "../../components/context/ThemeProvider.jsx";
import my_photo from "../../assets/my_photo.webp";
import location_sign from "../../assets/icons/location.svg";
import contours from "../../assets/parallax/contours.svg";
import contoursBand from "../../assets/parallax/contours-band.svg";
import AirQuality from "../eco/AirQuality.jsx";
import TechStack from "../TechStack.jsx";
import Reveal from "../Reveal.jsx";
import WorkArchive from "../eco/WorkArchive";
import { useParallax } from "../utils/useParallax.jsx";
import { ecoProjectsList } from "../../helpers/ecoProjectsList";
import { localize } from "../../helpers/localize";

const directions = [
  { icon: "🌳", title: "Service EIA title", text: "Service EIA text" },
  { icon: "🏭", title: "Service permits title", text: "Service permits text" },
  { icon: "🔬", title: "Service monitoring title", text: "Service monitoring text" },
  { icon: "🗺️", title: "Service web title", text: "Service web text" },
];

const Home = () => {
  const { t, language } = useContext(ThemeContext);
  useParallax();

  return (
    <main className="home">
      {/* Перший екран: м'які кольорові плями та топографічні ізолінії з параллаксом */}
      <section className="home_hero">
        <div className="home_hero__sky" />
        <div className="home_hero__blob home_hero__blob--green" data-speed="0.3" />
        <div className="home_hero__blob home_hero__blob--yellow" data-speed="-0.2" />
        <div className="home_hero__blob home_hero__blob--mint" data-speed="0.15" />
        <div className="home_hero__contours" style={{ "--contours": `url(${contours})` }} data-speed="0.12" />

        <div className="home_hero__inner">
          <Reveal className="home_hero__photo">
            <img src={my_photo} alt={t("Alex Rozumniy")} />
          </Reveal>
          <Reveal className="home_hero__content" delay={150}>
            <p className="home_hero__location">
              <img src={location_sign} alt="" aria-hidden="true" />
              {t("Kharkiv")}, {t("Ukraine")}
            </p>
            <h1 className="home_hero__name">{t("Alex Rozumniy")}</h1>
            <p className="home_hero__role">{t("Home role")}</p>
            <p className="home_hero__slogan">{t("Hero slogan")}</p>
            <div className="home_hero__actions">
              <Link to="/eco_projects" className="home_btn home_btn--primary">
                {t("View eco projects")}
              </Link>
              <Link to="/contact_me" className="home_btn home_btn--ghost">
                {t("Discuss a project")}
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Чим я займаюся */}
      <section className="home_section">
        <Reveal as="h2" className="home_section__title">{t("What I do")}</Reveal>
        <Reveal as="p" className="home_section__lead" delay={100}>{t("Hero text")}</Reveal>
        <ul className="home_directions">
          {directions.map((d, i) => (
            <Reveal as="li" key={d.title} className="home_direction" delay={i * 120}>
              <span className="home_direction__icon" aria-hidden="true">{d.icon}</span>
              <h3 className="home_direction__title">{t(d.title)}</h3>
              <p className="home_direction__text">{t(d.text)}</p>
            </Reveal>
          ))}
        </ul>
        <Reveal className="home_section__more">
          <Link to="/services" className="home_link">{t("Learn more")} →</Link>
        </Reveal>
      </section>

      {/* Параллакс-смуга з полем */}
      <section className="home_band">
        <div className="home_band__bg" style={{ "--contours": `url(${contoursBand})` }} data-speed="0.15" />
        <Reveal as="p" className="home_band__quote">{t("Band quote")}</Reveal>
      </section>

      {/* Екопроєкти */}
      <section className="home_section">
        <Reveal as="h2" className="home_section__title">{t("Recent eco projects")}</Reveal>
        <ul className="home_projects">
          {ecoProjectsList.slice(0, 3).map((p, i) => (
            <Reveal as="li" key={p.id} className="home_project" delay={i * 120}>
              <span className="home_project__meta">
                {localize(p.location, language)} · {p.year}
              </span>
              <h3 className="home_project__title">{localize(p.title, language)}</h3>
              <p className="home_project__text">{localize(p.description, language)}</p>
              <span className="home_project__result">{localize(p.result, language)}</span>
            </Reveal>
          ))}
        </ul>
        <Reveal className="home_section__more">
          <Link to="/eco_projects" className="home_link">{t("All eco projects")} →</Link>
        </Reveal>
      </section>

      {/* Архів робіт — стрічка, що прокручується */}
      <WorkArchive />

      {/* Якість повітря */}
      <section className="home_section home_section--air">
        <Reveal className="home_air__text">
          <h2 className="home_section__title">{t("Why air matters")}</h2>
          <p>{t("Why air text")}</p>
        </Reveal>
        <Reveal delay={150}>
          <AirQuality />
        </Reveal>
      </section>

      {/* Заклик до дії */}
      <section className="home_cta">
        <Reveal>
          <h2 className="home_cta__title">{t("CTA title")}</h2>
          <p className="home_cta__text">{t("CTA text")}</p>
          <Link to="/contact_me" className="home_btn home_btn--primary">{t("Discuss a project")}</Link>
        </Reveal>
      </section>

      <TechStack />
    </main>
  );
};

export default Home;
