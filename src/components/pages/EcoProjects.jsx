import { Component, useContext, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import ProjectsMap from "../eco/ProjectsMap";
import { ThemeContext } from "../context/ThemeProvider";
import { mapObjects, objectTypes, objectsRound } from "../../helpers/mapObjects";
import { localize } from "../../helpers/localize";
import WorkArchive, { ArchiveRows } from "../eco/WorkArchive";
import Permits from "../eco/Permits";
import KeyProjects from "../eco/KeyProjects";
import Services from "./Services";
import fields from "../../assets/backgrounds/fields.webp";
import fieldsMobile from "../../assets/backgrounds/fields-mobile.webp";
import PhotoBg from "../PhotoBg.jsx";
import Reveal from "../Reveal.jsx";
import { playHover, playClick, playCreak } from "../utils/sound.jsx";

// карта підключена напряму (без окремого відкладеного шматка), щоб вона не могла «загубитися» після оновлення сайту
class MapGuard extends Component {
  state = { err: false };
  static getDerivedStateFromError() { return { err: true }; }
  render() {
    if (!this.state.err) return this.props.children;
    return (
      <div className="projects_map projects_map--error">
        <p>Карту не вдалося показати.</p>
        <button type="button" onClick={() => window.location.reload()}>Оновити сторінку</button>
      </div>
    );
  }
}

const EcoProjects = () => {
  const { t, language } = useContext(ThemeContext);
  const [type, setType] = useState("all");
  const location = useLocation();
  // глобус у правому меню веде до карти, посилання на послуги — до дверей
  useEffect(() => {
    const target = location.state?.toMap ? ".eco_page__map" : location.state?.toDoors ? ".services" : null;
    if (!target) return undefined;
    const id = setTimeout(() => {
      const el = document.querySelector(target);
      if (!el) return;
      const nav = document.querySelector(".nav")?.getBoundingClientRect().height || 70;
      window.scrollTo({ top: Math.max(0, window.scrollY + el.getBoundingClientRect().top - nav - (location.state.toMap ? 64 : 0)), behavior: "smooth" });
    }, 450);
    return () => clearTimeout(id);
  }, [location.key, location.state]);

  const counts = useMemo(() => {
    const c = {};
    mapObjects.forEach((o) => (c[o.type] = (c[o.type] || 0) + 1));
    return Object.entries(c).sort((a, b) => b[1] - a[1]);
  }, []);
  const cities = new Set(mapObjects.map((o) => o.city.ua)).size;
  const shown = type === "all" ? mapObjects : mapObjects.filter((o) => o.type === type);

  return (
    <main className="eco_page">
      <header className="eco_page__head photo_bg_host">
        <PhotoBg className="photo_bg--fade" src={fields} mobile={fieldsMobile} eager />
        <Reveal as="h1" className="eco_page__title" delay={80}>{t("Eco projects")}</Reveal>
        <Reveal as="p" className="eco_page__intro" delay={160}>{t("Eco projects intro")}</Reveal>
        <Reveal className="eco_page__stats" delay={240}>
          <div><b>{objectsRound}+</b><span>{t("Map objects")}</span></div>
          <div><b>{cities}</b><span>{t("Map cities")}</span></div>
          <div><b>{Math.min(...mapObjects.map((o) => o.year))}–{Math.max(...mapObjects.map((o) => o.year))}</b><span>{t("Map years")}</span></div>
        </Reveal>
      </header>

      <Reveal className="eco_page__map_label">
        <span className="eco_page__eyebrow">{t("Map eyebrow")}</span>
      </Reveal>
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
        <MapGuard>
          <ProjectsMap objects={shown} language={language} hint={t("Map wheel hint")} />
        </MapGuard>
      </Reveal>

      <Services />

      <section className="eco_featured">
        <Reveal as="h2" className="home_section__title keyp-title">{t("Featured projects")}</Reveal>
        <KeyProjects />
      </section>

      <WorkArchive rows={false} />
      <Permits />
      <section className="archive archive--strip" aria-label={t("Archive title")}>
        <ArchiveRows />
      </section>
    </main>
  );
};

export default EcoProjects;
