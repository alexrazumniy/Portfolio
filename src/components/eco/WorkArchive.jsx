import { useContext } from "react";
import { ThemeContext } from "../context/ThemeProvider";
import { workArchive } from "../../helpers/workArchive";
import { mapObjects } from "../../helpers/mapObjects";
import Reveal from "../Reveal.jsx";

// Дві нескінченні стрічки карток, що їдуть назустріч одна одній
const Row = ({ items, lng, reverse }) => (
  <div className={`archive__row${reverse ? " archive__row--reverse" : ""}`}>
    <ul className="archive__track">
      {[...items, ...items].map((w, i) => (
        <li className="archive__item" key={i} aria-hidden={i >= items.length}>
          <span className="archive__icon">{w.icon}</span>
          <span>
            <b>{w[lng] || w.ua}</b>
            <small>{w.place[lng] || w.place.ua}</small>
          </span>
        </li>
      ))}
    </ul>
  </div>
);

const WorkArchive = () => {
  const { t, language } = useContext(ThemeContext);
  const half = Math.ceil(workArchive.length / 2);

  return (
    <section className="archive">
      <Reveal as="h2" className="home_section__title">{t("Archive title")}</Reveal>
      <Reveal as="p" className="archive__lead" delay={100}>{t("Archive lead")}</Reveal>
      <Reveal className="archive__stats" delay={150}>
        <div><b>{mapObjects.length}+</b><span>{t("Archive stat objects")}</span></div>
        <div><b>2012</b><span>{t("Archive stat since")}</span></div>
        <div><b>5</b><span>{t("Archive stat areas")}</span></div>
      </Reveal>
      <Row items={workArchive.slice(0, half)} lng={(language || "ua").slice(0, 2)} />
      <Row items={workArchive.slice(half)} lng={(language || "ua").slice(0, 2)} reverse />
    </section>
  );
};

export default WorkArchive;
