import { useContext } from "react";
import { Link } from "react-router-dom";
import { ThemeContext } from "../../components/context/ThemeProvider.jsx";
import location_sign from "../../assets/icons/location.svg";
import heroField from "../../assets/backgrounds/barley.webp";
import heroFieldMobile from "../../assets/backgrounds/barley-mobile.webp";
import river from "../../assets/backgrounds/river.webp";
import riverMobile from "../../assets/backgrounds/river-mobile.webp";
import meadow from "../../assets/backgrounds/meadow.webp";
import meadowMobile from "../../assets/backgrounds/meadow-mobile.webp";
import PhotoBg from "../PhotoBg.jsx";
import AirQuality from "../eco/AirQuality.jsx";
import CountUp from "../CountUp.jsx";
import { mapObjects, objectsRound } from "../../helpers/mapObjects";
import Reveal from "../Reveal.jsx";
import WorkArchive from "../eco/WorkArchive";
import { useParallax } from "../utils/useParallax.jsx";
import KeyProjects from "../eco/KeyProjects";

const directions = [
  { icon: "🏭", title: "Service permits title", text: "Service permits text" },
  { icon: "🌳", title: "Service EIA title", text: "Service EIA text" },
  { icon: "🔬", title: "Service monitoring title", text: "Service monitoring text" },
  { icon: "♻️", title: "Service waste title", text: "Service waste text" },
  { icon: "🗺️", title: "Service web title", text: "Service web text" },
];

const Home = () => {
  const { t, language } = useContext(ThemeContext);
  useParallax();

  return (
    <main className="home">
      {/* Перший екран: фото ячмінного поля з параллаксом і світлою вуаллю під текстом */}
      <section className="home_hero">
        <picture className="home_hero__photo" data-speed="0.12">
          <source media="(max-width: 700px)" srcSet={heroFieldMobile} />
          <img src={heroField} alt="" fetchpriority="high" decoding="async" />
        </picture>
        <div className="home_hero__veil" />

        <div className="home_hero__inner home_hero__inner--docs">
          <Reveal className="home_hero__content">
            <p className="home_hero__location">
              <img loading="lazy" decoding="async" src={location_sign} alt="" aria-hidden="true" />
              {t("Kharkiv")}, {t("Ukraine")}
            </p>
            <h1 className="home_hero__name">
              {/* кожне речення з нового рядка */}
              {t("Hero headline").split(". ").map((s, i, all) => (
                <span key={s}>{s}{i < all.length - 1 && ". "}</span>
              ))}
            </h1>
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
                {(i === 0 || i === 2) && (
                  <span className="doc__status">✓ {t(i === 0 ? "Status registered" : "Stamp approved")}</span>
                )}
                {i === 2 ? (
                  <ul className="doc__done">
                    {[1, 2, 3, 4].map((n) => <li key={n}>{t(`Doc permit done ${n}`)}</li>)}
                  </ul>
                ) : (
                  <>
                    <span className="doc__line" style={{ width: "92%" }} />
                    <span className="doc__line" style={{ width: "78%" }} />
                    <span className="doc__line" style={{ width: "85%" }} />
                    <span className="doc__line doc__line--short" />
                  </>
                )}
                <div className="doc__chart">
                  {[38, 62, 45, 80, 56, 30, 70].map((h, k) => (
                    <i key={k} style={{ height: `${h}%`, animationDelay: `${0.8 + k * 0.08}s` }} />
                  ))}
                </div>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Цифри */}
      <section className="home_stats">
        <Reveal className="home_stats__item"><b><CountUp to={objectsRound} />+</b><span>{t("Map objects")}</span></Reveal>
        <Reveal className="home_stats__item" delay={100}><b><CountUp to={new Set(mapObjects.map((o) => o.city.ua)).size} /></b><span>{t("Map cities")}</span></Reveal>
        <Reveal className="home_stats__item" delay={200}><b><CountUp to={Math.min(...mapObjects.map((o) => o.year))} from={2000} /></b><span>{t("Archive stat since")}</span></Reveal>
        <Reveal className="home_stats__item" delay={300}><b><CountUp to={5} /></b><span>{t("Stat areas short")}</span></Reveal>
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
          <Link to="/eco_projects" state={{ toDoors: true }} className="home_link">{t("Learn more")} →</Link>
        </Reveal>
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

      {/* Параллакс-смуга з річкою */}
      <section className="home_band photo_bg_host">
        <PhotoBg className="photo_bg--band" src={river} mobile={riverMobile} speed="0.15" />
        <Reveal as="p" className="home_band__quote">{t("Band quote")}</Reveal>
      </section>

      {/* Екопроєкти */}
      <section className="home_section">
        <Reveal as="h2" className="home_section__title keyp-title">{t("Recent eco projects")}</Reveal>
        <KeyProjects />
        <Reveal className="home_section__more">
          <Link to="/eco_projects" className="home_link">{t("All eco projects")} →</Link>
        </Reveal>
      </section>

      {/* Архів робіт — стрічка, що прокручується */}
      <WorkArchive stats={false} />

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
      <section className="home_cta photo_bg_host">
        <PhotoBg src={meadow} mobile={meadowMobile} />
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
