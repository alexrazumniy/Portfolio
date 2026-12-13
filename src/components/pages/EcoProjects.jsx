import { Component, useContext, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import ProjectsMap from "../eco/ProjectsMap";
import { ThemeContext } from "../context/ThemeProvider";
import { mapObjects, objectTypes } from "../../helpers/mapObjects";
import { localize } from "../../helpers/localize";
import WorkArchive from "../eco/WorkArchive";
import Reveal from "../Reveal.jsx";
import { playHover, playClick, playCreak } from "../utils/sound.jsx";

// карта підключена напряму (без окремого відкладеного шматка), щоб вона не могла «загубитися» після оновлення сайту
const KEY_ICON = { logistics: "🏭", boiler: "🔥", fuel: "⛽" };
const KEY_LABEL = { ua: "II група · дозвіл на викиди", ru: "II группа · разрешение на выбросы", en: "Group II · emission permit" };
// ключові проєкти — об'єкти II групи з карти (без розписаного опису)
const keyObjects = mapObjects.filter((o) => o.group === 2);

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
  // глобус у правому меню: одразу показуємо блок з картою
  useEffect(() => {
    if (!location.state?.toMap) return undefined;
    const id = setTimeout(() => {
      const el = document.querySelector(".eco_page__map");
      if (!el) return;
      const nav = document.querySelector(".nav")?.getBoundingClientRect().height || 70;
      window.scrollTo({ top: Math.max(0, window.scrollY + el.getBoundingClientRect().top - nav - 64), behavior: "smooth" });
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
        <MapGuard>
          <ProjectsMap objects={shown} language={language} hint={t("Map wheel hint")} />
        </MapGuard>
        <p className="eco_page__hint">{t("Map hint")}</p>
      </Reveal>

      <section className="eco_featured">
        <Reveal as="h2" className="home_section__title">{t("Featured projects")}</Reveal>
        <div className="keyp">
          {keyObjects.map((o, i) => (
            <Reveal key={o.id} className="keyp__card" delay={(i % 3) * 90} onMouseEnter={playCreak}>
              <span className="keyp__icon" aria-hidden="true">{KEY_ICON[o.type] || "🏭"}</span>
              <h3>{localize(o.typeLabel, language)}</h3>
              <p className="keyp__place">📍 {localize(o.city, language)} · {o.year}</p>
              <span className="keyp__badge">{(KEY_LABEL[language] || KEY_LABEL.ua)}</span>
            </Reveal>
          ))}
        </div>
      </section>

      <WorkArchive />
    </main>
  );
};

export default EcoProjects;
