import { useContext } from "react";
import { Link } from "react-router-dom";
import { ThemeContext } from "../../components/context/ThemeProvider.jsx";
import my_photo from "../../assets/my_photo.jpg";
import location_sign from "../../assets/icons/location.svg";
import AirQuality from "../eco/AirQuality.jsx";
import TechStack from "../TechStack.jsx";

const directions = [
  { icon: "🌳", title: "Service EIA title", text: "Service EIA text" },
  { icon: "🏭", title: "Service permits title", text: "Service permits text" },
  { icon: "🔬", title: "Service monitoring title", text: "Service monitoring text" },
  { icon: "🗺️", title: "Service web title", text: "Service web text" },
];

const Home = () => {
  const { t } = useContext(ThemeContext);

  return (
    <main className="home">
      <section className="home_hero">
        <div className="home_hero__photo">
          <img src={my_photo} alt={t("Alex Rozumniy")} />
        </div>
        <div className="home_hero__content">
          <p className="home_hero__location">
            <img src={location_sign} alt="" aria-hidden="true" />
            {t("Kharkiv")}, {t("Ukraine")}
          </p>
          <h1 className="home_hero__name">{t("Alex Rozumniy")}</h1>
          <p className="home_hero__role">{t("Home role")}</p>
          <p className="home_hero__slogan">{t("Hero slogan")}</p>
          <p className="home_hero__text">{t("Hero text")}</p>
          <div className="home_hero__actions">
            <Link to="/eco_projects" className="home_btn home_btn--primary">
              {t("View eco projects")}
            </Link>
            <Link to="/contact_me" className="home_btn home_btn--ghost">
              {t("Discuss a project")}
            </Link>
          </div>
        </div>
      </section>

      <section className="home_section">
        <h2 className="home_section__title">{t("What I do")}</h2>
        <ul className="home_directions">
          {directions.map((d) => (
            <li key={d.title} className="home_direction">
              <span className="home_direction__icon" aria-hidden="true">{d.icon}</span>
              <h3 className="home_direction__title">{t(d.title)}</h3>
              <p className="home_direction__text">{t(d.text)}</p>
            </li>
          ))}
        </ul>
        <div className="home_section__more">
          <Link to="/services" className="home_link">{t("Learn more")} →</Link>
        </div>
      </section>

      <section className="home_section home_section--air">
        <AirQuality />
      </section>

      <TechStack />
    </main>
  );
};

export default Home;
