import { useContext, useEffect, useState } from "react";
import CuckooSvg from "./CuckooSvg";
import { useLocation, useNavigate } from "react-router-dom";
import { ThemeContext } from "../context/ThemeProvider";

// «Моє IT минуле»: крихітний годинник із зозулею збоку екрана.
// Зозуля вистрибує час від часу; клік відкриває сторінку «Моє IT минуле».
// Шишки-гирі — ялинові, луски розташовані спіраллю (кут 137,5°), як у справжніх.

const TEXT = {
  ua: { label: "Моє IT минуле", open: "Відкрити «Моє IT минуле»" },
  ru: { label: "Моё IT прошлое", open: "Открыть «Моё IT прошлое»" },
  en: { label: "My IT past", open: "Open “My IT past”" },
};

const CuckooClock = () => {
  const { language } = useContext(ThemeContext);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const tx = TEXT[(language || "ua").slice(0, 2)] || TEXT.ua;
  const [show, setShow] = useState(false);
  useEffect(() => { const a = setTimeout(() => setShow(true), 1800); return () => clearTimeout(a); }, []);
  // на самій сторінці «Моє IT минуле» годинник не потрібен
  if (pathname === "/portfolio") return null;
  return (
    <a href="#/portfolio" className={`cuckoo${show ? " cuckoo--in" : ""}`} aria-label={tx.open} title={tx.label}
      tabIndex={show ? 0 : -1}
      onClick={(e) => { e.preventDefault(); navigate("/portfolio"); }}>
      <span className="cuckoo__plate">{tx.label}</span>
      <CuckooSvg />
    </a>
  );
};

export default CuckooClock;
