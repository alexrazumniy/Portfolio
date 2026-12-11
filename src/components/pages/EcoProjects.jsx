import { useContext, useMemo, useState, lazy, Suspense } from "react";
import { ThemeContext } from "../context/ThemeProvider";
import { ecoProjectsList } from "../../helpers/ecoProjectsList";
import { mapObjects, objectTypes } from "../../helpers/mapObjects";
import { localize } from "../../helpers/localize";
import WorkArchive from "../eco/WorkArchive";
import Reveal from "../Reveal.jsx";
import { playHover, playClick, playCreak } from "../utils/sound.jsx";

// карта з Leaflet — окремим шматком, вантажиться лише на цій сторінці
const ProjectsMap = lazy(() => import("../eco/ProjectsMap").catch((err) => {
  // старий шматок після деплою — один раз перезавантажуємо сторінку
  if (!sessionStorage.getItem("chunkReload")) { sessionStorage.setItem("chunkReload", "1"); window.location.reload(); }
  throw err;
}));

const EcoProjects = () => {
  const { t, language } = useContext(ThemeContext);
  const [type, setType] = useState("all");

  const counts = useMemo(() => {
    const c = {};
    mapObjects.forEach((o) => (c[o.type] = (c[o.type] || 0) + 1));
    return Object.entries(c).sort((a, b) => b[1] - a[1]);
  }, []);
  const cities = new Set(mapObjects.map((o) => o.city.ua)).size;
  const shown = type === "all" ? mapObjects : mapObjects.filter((o) => o.type === type);

  return (
    <main className="eco_page">
      <header className="eco_page__head">
        <Reveal as="span" className="eco_page__eyebrow">{t("Map eyebrow")}</Reveal>
        <Reveal as="h1" className="eco_page__title" delay={80}>{t("Eco projects")}</Reveal>
        <Reveal as="p" className="eco_page__intro" delay={160}>{t("Eco projects intro")}</Reveal>
        <Reveal className="eco_page__stats" delay={240}>
          <div><b>{mapObjects.length}</b><span>{t("Map objects")}</span></div>
          <div><b>{cities}</b><span>{t("Map cities")}</span></div>
          <div><b>{Math.min(...mapObjects.map((o) => o.year))}–{Math.max(...mapObjects.map((o) => o.year))}</b><span>{t("Map years")}</span></div>
        </Reveal>
      </header>

      <Reveal className="eco_page__map">
        <div className="map_filters">
          <button
            className={`map_filter${type === "all" ? " map_filter--active" : ""}`}
            onMouseEnter={() => playHover(0)}
            onClick={() => { playClick(); setType("all"); }}
          >
            {t("Map legend all")} <i>{mapObjects.length}</i>
          </button>
          {counts.map(([k, n], i) => (
            <button
              key={k}
              className={`map_filter${type === k ? " map_filter--active" : ""}`}
              onMouseEnter={() => playHover(i + 1)}
              onClick={() => { playClick(); setType(k); }}
            >
              {localize(objectTypes[k], language)} <i>{n}</i>
            </button>
          ))}
        </div>
        <Suspense fallback={<div className="projects_map projects_map--loading" aria-busy="true" />}>
          <ProjectsMap objects={shown} language={language} hint={t("Map wheel hint")} />
        </Suspense>
        <p className="eco_page__hint">{t("Map hint")}</p>
      </Reveal>

      <section className="eco_featured">
        <Reveal as="h2" className="home_section__title">{t("Featured projects")}</Reveal>
        {ecoProjectsList.map((p, i) => (
          <Reveal key={p.id} className={`feat${i % 2 ? " feat--reverse" : ""}`} delay={100} onMouseEnter={playCreak}>
            <div className="feat__aside">
              <span className="feat__year">{p.year}</span>
              <span className="feat__place">📍 {localize(p.location, language)}</span>
              <div className="feat__tags">
                {p.tags.map((tag) => <span key={tag}>{tag}</span>)}
              </div>
              <span className="feat__result">✓ {localize(p.result, language)}</span>
            </div>
            <div className="feat__body">
              <h3>{localize(p.title, language)}</h3>
              <p>{localize(p.description, language)}</p>
              <p className="feat__steps-title">{t("Work done")}</p>
              <ul className="eco_card__steps">
                {localize(p.steps, language).map((st) => <li key={st}>{st}</li>)}
              </ul>
              <p className="feat__role"><b>{t("Role")}:</b> {localize(p.role, language)}</p>
            </div>
          </Reveal>
        ))}
      </section>

      <WorkArchive />
    </main>
  );
};

export default EcoProjects;
