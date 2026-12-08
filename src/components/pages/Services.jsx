import { useContext } from "react";
import { Link } from "react-router-dom";
import { ThemeContext } from "../context/ThemeProvider";

const services = [
  { icon: "🌳", title: "Service EIA title", text: "Service EIA text" },
  { icon: "🏭", title: "Service permits title", text: "Service permits text" },
  { icon: "🔬", title: "Service monitoring title", text: "Service monitoring text" },
  { icon: "🗺️", title: "Service web title", text: "Service web text" },
];

const Services = () => {
  const { t } = useContext(ThemeContext);

  return (
    <main className="section eco">
      <h1 className="title-1">{t("Services")}</h1>
      <p className="eco__intro">{t("Services intro")}</p>
      <ul className="eco_cards">
        {services.map((s) => (
          <li key={s.title} className="eco_card">
            <div className="eco_card__icon" aria-hidden="true">{s.icon}</div>
            <h3 className="eco_card__title">{t(s.title)}</h3>
            <p>{t(s.text)}</p>
          </li>
        ))}
      </ul>
      <div className="eco__cta">
        <Link to="/contact_me" className="eco__cta-btn">{t("Discuss a project")}</Link>
      </div>
    </main>
  );
};

export default Services;
