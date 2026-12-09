import { useContext } from "react";
import { ThemeContext } from "./context/ThemeProvider";
import { NavLink } from "react-router-dom";
import { playCreak, playDoor } from "./utils/sound.jsx";

const ProjectCard = ({ id, img, title }) => {
  const { currentTheme } = useContext(ThemeContext)

  return (
    <NavLink to={`/project/${id}`} onClick={playDoor}>
      <li className={`project project-${currentTheme}`} onMouseEnter={playCreak}>
        <img src={img} alt={title} className="project__img" />
        <h3 className="project__title">{title}</h3>
      </li>
    </NavLink>
  );
};

export default ProjectCard;
