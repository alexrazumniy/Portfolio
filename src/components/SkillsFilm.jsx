import { useContext } from "react";
import { ThemeContext } from "./context/ThemeProvider.jsx";
import html from "../assets/skills-icons/html.svg";
import css from "../assets/skills-icons/css.svg";
import js from "../assets/skills-icons/js.svg";
import react from "../assets/skills-icons/react.svg";
import redux from "../assets/skills-icons/redux.svg";
import sass from "../assets/skills-icons/sass.svg";
import vite from "../assets/skills-icons/vite.svg";
import node from "../assets/skills-icons/node.svg";
import git from "../assets/skills-icons/git.svg";
import figma from "../assets/skills-icons/figma.svg";
import webpack from "../assets/skills-icons/webpack.svg";
import photoshop from "../assets/skills-icons/photoshop.svg";
import premiere from "../assets/skills-icons/premiere.svg";
import coreldraw from "../assets/skills-icons/coreldraw.svg";

// Кадри плівки: лише значки технологій, без підписів
const frames = [
  ["HTML", html], ["CSS", css], ["JavaScript", js], ["React", react], ["Redux", redux],
  ["Sass", sass], ["Vite", vite], ["Webpack", webpack], ["Node.js", node], ["Git", git],
  ["Figma", figma], ["Photoshop", photoshop], ["Premiere", premiere], ["CorelDraw", coreldraw],
];

// Котушка з плівкою зліва зверху на сторінці: кадри повільно перемотуються
const SkillsFilm = () => {
  const { t } = useContext(ThemeContext);
  const list = [...frames, ...frames];

  return (
    <aside className="film" aria-label={t("Film title")}>
      <div className="film__roll film__roll--top" aria-hidden="true" />
      <div className="film__strip">
        <ul className="film__reel">
          {list.map(([name, icon], i) => (
            <li key={i} className="film__frame" title={name} aria-hidden={i >= frames.length}>
              <img loading="lazy" decoding="async" src={icon} alt={i < frames.length ? name : ""} />
            </li>
          ))}
        </ul>
      </div>
      <div className="film__roll film__roll--bottom" aria-hidden="true" />
    </aside>
  );
};

export default SkillsFilm;
