import { useContext, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ThemeContext } from "../context/ThemeProvider";
import { playClick } from "../utils/sound";

// Лише на «Про себе»: через 2,5 с зліва вгорі випливає кнопка «Моє темне IT-минуле» → Вебісторія
const ItPast = () => {
  const { t } = useContext(ThemeContext);
  const { pathname } = useLocation();
  const [show, setShow] = useState(false);
  useEffect(() => {
    setShow(false);
    if (pathname !== "/about_me") return;
    const a = setTimeout(() => setShow(true), 2500);
    return () => clearTimeout(a);
  }, [pathname]);
  return null;
  // eslint-disable-next-line no-unreachable
  return (
    <Link to="/portfolio" className={`it_past${show ? " it_past--in" : ""}`} onClick={playClick} tabIndex={show ? 0 : -1}>
      <span className="it_past__icon" aria-hidden="true">🕶️</span>
      {t("IT past")}
      <span className="it_past__arrow" aria-hidden="true">→</span>
    </Link>
  );
};

export default ItPast;
