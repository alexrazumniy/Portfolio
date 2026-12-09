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

const stack = [
  ["HTML", html], ["CSS", css], ["JavaScript", js], ["React", react], ["Redux", redux],
  ["Sass", sass], ["Vite", vite], ["Node.js", node], ["Git", git], ["Figma", figma],
];

// Ненав'язливий рядок технологій: сірі іконки, кольорові при наведенні
const TechStack = () => {
  const { t } = useContext(ThemeContext);

  return (
    <div className="tech_stack">
      <span className="tech_stack__label">{t("Tech stack")}</span>
      <ul className="tech_stack__list">
        {stack.map(([name, icon]) => (
          <li key={name} className="tech_stack__item" title={name}>
            <img src={icon} alt={name} />
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TechStack;
