import { useContext } from "react";
import useFilmScroll from "./utils/useFilmScroll.jsx";
import { ThemeContext } from "./context/ThemeProvider.jsx";
import { playFilmAdvance } from "./utils/sound.jsx";

// Фото одногрупників: кладіть стиснені .webp у src/assets/students/ — підхопляться самі
const photos = Object.values(import.meta.glob("../assets/students/*.{webp,jpg,jpeg,png}", { eager: true, import: "default" }));

const TITLE = { ua: "Одногрупники", en: "Classmates", ru: "Одногруппники" };
const FRAME = 62; // висота кадру з відступом, px
const FRAME_X = 74; // ширина кадру з відступом у горизонтальній плівці

// Плівка праворуч: повільно їде вгору; при наведенні курсор-рука гортає від центру, клацання камери на кожен кадр
const StudentsFilm = () => {
  const { language } = useContext(ThemeContext);
  const { reel, handlers, dir } = useFilmScroll({ count: photos.length, frame: FRAME, frameX: FRAME_X, onFrame: (v) => playFilmAdvance(v), horizontalQuery: "(max-width: 900px)" });

  if (!photos.length) return null;

  const list = [...photos, ...photos];
  const title = TITLE[language] || TITLE.ua;

  return (
    <aside
      className={`film film--right film--hand${dir ? " film--" + dir : ""}`}
      aria-label={title}
      title={title}
      {...handlers}
    >
      <div className="film__roll film__roll--top" aria-hidden="true" />
      <div className="film__strip">
        <ul className="film__reel film__reel--js" ref={reel}>
          {list.map((src, i) => (
            <li key={i} className="film__frame film__frame--photo" aria-hidden={i >= photos.length}>
              <img loading="lazy" decoding="async" width="56" height="56" src={src} alt="" draggable="false" />
            </li>
          ))}
        </ul>
      </div>
      <div className="film__roll film__roll--bottom" aria-hidden="true" />
    </aside>
  );
};

export default StudentsFilm;
