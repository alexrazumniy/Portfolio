import { useContext } from "react";
import { createPortal } from "react-dom";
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

// Кадри плівки: іконки hard skills і емодзі soft skills
const frames = [
  ["HTML", html], ["CSS", css], ["💬", "Communication"], ["JavaScript", js], ["React", react],
  ["🤝", "Teamwork skills"], ["Redux", redux], ["Sass", sass], ["🔍", "Attention to details"],
  ["Vite", vite], ["Webpack", webpack], ["🧭", "Self-organization"], ["Node.js", node], ["Git", git],
  ["📊", "Analytic skills"], ["Figma", figma], ["Photoshop", photoshop], ["⚡", "Getting Things Done"],
  ["Premiere", premiere], ["CorelDraw", coreldraw], ["🌱", "Easy adaptation"],
];

// Котушка з плівкою в кутку: кадри повільно перемотуються
const SkillsFilm = () => {
  const { t } = useContext(ThemeContext);
  const list = [...frames, ...frames];

  return createPortal(
    <aside className="film" aria-label={t("Film title")}>
      <div className="film__can"><span>{t("Film title")}</span></div>
      <div className="film__strip">
        <ul className="film__reel">
          {list.map(([a, b], i) => {
            const isIcon = typeof b === "string" && /\.(svg|png)|^data:|\/assets\//.test(b);
            return (
              <li key={i} className="film__frame" aria-hidden={i >= frames.length}>
                {isIcon ? (
                  <>
                    <img src={b} alt="" />
                    <small>{a}</small>
                  </>
                ) : (
                  <>
                    <span className="film__emoji">{a}</span>
                    <small>{t(b)}</small>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <div className="film__roller" />
    </aside>,
    document.body
  );
};

export default SkillsFilm;
