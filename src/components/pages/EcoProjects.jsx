import { useContext } from "react";
import { ThemeContext } from "../context/ThemeProvider";
import { ecoProjectsList } from "../../helpers/ecoProjectsList";
import { localize } from "../../helpers/localize";
import ProjectsMap from "../eco/ProjectsMap";
import AirQuality from "../eco/AirQuality";
import WorkArchive from "../eco/WorkArchive";
import Reveal from "../Reveal.jsx";

const EcoProjects = () => {
  const { t, language } = useContext(ThemeContext);

  return (
    <main className="section eco">
      <h1 className="title-1">{t("Eco projects")}</h1>
      <p className="eco__intro">{t("Eco projects intro")}</p>

      <div className="eco__top">
        <div className="eco__map">
          <h2 className="eco__subtitle">{t("Projects map")}</h2>
          <ProjectsMap projects={ecoProjectsList} language={language} />
        </div>
        <AirQuality />
      </div>

      <ul className="eco_cards">
        {ecoProjectsList.map((p, i) => (
          <Reveal as="li" key={p.id} className="eco_card" delay={i * 150}>
            <div className="eco_card__meta">
              {localize(p.location, language)} · {p.year}
            </div>
            <h3 className="eco_card__title">{localize(p.title, language)}</h3>
            <p>{localize(p.description, language)}</p>
            {p.steps && (
              <>
                <p className="eco_card__steps-title"><b>{t("Work done")}:</b></p>
                <ul className="eco_card__steps">
                  {localize(p.steps, language).map((st) => (
                    <li key={st}>{st}</li>
                  ))}
                </ul>
              </>
            )}
            <p>
              <b>{t("Role")}:</b> {localize(p.role, language)}
            </p>
            <p>
              <b>{t("Result")}:</b> {localize(p.result, language)}
            </p>
            <div className="eco_card__tags">
              {p.tags.map((tag) => (
                <span key={tag} className="eco_card__tag">{tag}</span>
              ))}
            </div>
          </Reveal>
        ))}
      </ul>

      <WorkArchive />
    </main>
  );
};

export default EcoProjects;
