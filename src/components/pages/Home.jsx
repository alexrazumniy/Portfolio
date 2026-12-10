import { useContext } from "react";
import { Link } from "react-router-dom";
import { ThemeContext } from "../../components/context/ThemeProvider.jsx";
import location_sign from "../../assets/icons/location.svg";
import contours from "../../assets/parallax/contours.svg";
import contoursBand from "../../assets/parallax/contours-band.svg";
import AirQuality from "../eco/AirQuality.jsx";
import CountUp from "../CountUp.jsx";
import { mapObjects } from "../../helpers/mapObjects";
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

        <div className="home_hero__inner home_hero__inner--docs">
          <Reveal className="home_hero__content">
            <p className="home_hero__location">
              <img loading="lazy" decoding="async" src={location_sign} alt="" aria-hidden="true" />
              {t("Kharkiv")}, {t("Ukraine")}
            </p>
            <h1 className="home_hero__name">{t("Hero headline")}</h1>
            {/* новий лозунг (екологія + IT) — поки з міткою «нове», старий заголовок лишається */}
            <p className="home_hero__tagline"><span className="badge-new">{t("New badge")}</span>{t("Hero tagline new")}</p>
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

          {/* Стос документів, що «проходять погодження» */}
          <Reveal className="doc_stack" delay={200} aria-hidden="true">
            {[
              ["🌳", "Doc EIA", "Doc EIA sub"],
              ["🏭", "Doc inventory", "Doc inventory sub"],
              ["📜", "Doc permit", "Doc permit sub"],
            ].map(([icon, title, sub], i) => (
              <div key={title} className={`doc doc--${i + 1}`} data-speed={0.06 * (i + 1)}>
                <div className="doc__head">
                  <span className="doc__icon">{icon}</span>
                  <span>
                    <b>{t(title)}</b>
                    <small>{t(sub)}</small>
                  </span>
                </div>
                <span className="doc__line" style={{ width: "92%" }} />
                <span className="doc__line" style={{ width: "78%" }} />
                <span className="doc__line" style={{ width: "85%" }} />
                <span className="doc__line doc__line--short" />
                <div className="doc__chart">
                  {[38, 62, 45, 80, 56, 30, 70].map((h, k) => (
                    <i key={k} style={{ height: `${h}%`, animationDelay: `${0.8 + k * 0.08}s` }} />
                  ))}
                </div>
                {i === 2 && <span className="doc__stamp">{t("Stamp approved")}</span>}
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Цифри */}
      <section className="home_stats">
        <Reveal className="home_stats__item"><b><CountUp to={mapObjects.length} />+</b><span>{t("Map objects")}</span></Reveal>
        <Reveal className="home_stats__item" delay={100}><b><CountUp to={new Set(mapObjects.map((o) => o.city.ua)).size} /></b><span>{t("Map cities")}</span></Reveal>
        <Reveal className="home_stats__item" delay={200}><b><CountUp to={Math.min(...mapObjects.map((o) => o.year))} from={2000} /></b><span>{t("Archive stat since")}</span></Reveal>
        <Reveal className="home_stats__item" delay={300}><b><CountUp to={5} /></b><span>{t("Stat areas short")}</span></Reveal>
      </section>

      {/* Як я працюю */}
      <section className="home_section home_process">
        <Reveal as="h2" className="home_section__title">{t("Process title")}</Reveal>
        <ol className="process">
          {[1, 2, 3, 4].map((n, i) => (
            <Reveal as="li" key={n} className="process__step" delay={i * 180}>
              <span className="process__num">{n}</span>
              <h3>{t(`Process ${n} title`)}</h3>
              <p>{t(`Process ${n} text`)}</p>
            </Reveal>
          ))}
        </ol>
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

    </main>
  );
};

export default Home;
