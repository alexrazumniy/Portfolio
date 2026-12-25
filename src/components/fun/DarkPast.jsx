import { useContext } from "react";
import { ThemeContext } from "../context/ThemeProvider";
import { education, softSkills } from "../../helpers/darkPast";

// Канцелярська шпилька з кульковою голівкою, що проколює листок
const Pin = ({ color = "#d9342b" }) => (
  <svg className="dpin" viewBox="0 0 40 40" aria-hidden="true">
    <path d="M10 9 L34 33" stroke="#9aa0a6" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M10 9 L19 18" stroke="#e7eaee" strokeWidth="0.7" strokeLinecap="round" />
    <circle cx="9" cy="8" r="5.2" fill={color} />
    <circle cx="7.4" cy="6.4" r="1.6" fill="#fff" opacity="0.7" />
  </svg>
);

const DarkPast = () => {
  const { language } = useContext(ThemeContext);
  const L = (o) => o[language] || o.ua;
  return (
    <section className="dark_past">
      <article className="dsheet dsheet--edu">
        <Pin color="#2f7fd8" />
        <h3 className="dsheet__title">{L(education.title)}</h3>
        <p className="dsheet__school">{L(education.secondary.school)}</p>
        <p className="dsheet__text">{L(education.secondary.about)}</p>
        <p className="dsheet__text dsheet__text--gap">{L(education.learned)}: {L(education.secondary.stack)}.</p>
        <p className="dsheet__school">{L(education.institute.school)}</p>
        <p className="dsheet__text dsheet__text--gap">{L(education.institute.about)}</p>
        <p className="dsheet__school">{education.school}</p>
        <p className="dsheet__text">{L(education.learned)}: {education.stack}.</p>
      </article>
      <article className="dsheet dsheet--soft">
        <Pin />
        <h3 className="dsheet__title">{L(softSkills.title)}</h3>
        <ul className="dsheet__list">
          {L(softSkills.items).map((x) => <li key={x}>{x}</li>)}
        </ul>
      </article>
    </section>
  );
};

export default DarkPast;
