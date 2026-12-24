import { useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ThemeContext } from "../context/ThemeProvider";
import DoorLink from "./DoorLink";

// «Моє IT минуле»: маленькі старовинні дверцята збоку під меню; світяться знизу, час від часу прочиняються.
// Клік — скрип, двері відчиняються, і ми заходимо на сторінку «Моє IT минуле».
const TEXT = {
  ua: { label: "Моє IT минуле", title: "Зайти в «Моє IT минуле»" },
  ru: { label: "Моё IT прошлое", title: "Зайти в «Моё IT прошлое»" },
  en: { label: "My IT past", title: "Enter “My IT past”" },
};

const DoorTab = () => {
  const { language } = useContext(ThemeContext);
  const { pathname } = useLocation();
  const tx = TEXT[(language || "ua").slice(0, 2)] || TEXT.ua;
  const [show, setShow] = useState(false);
  useEffect(() => { const a = setTimeout(() => setShow(true), 1800); return () => clearTimeout(a); }, []);
  if (pathname === "/portfolio") return null; // на самій сторінці є вихід
  return (
    <div className={`doortab${show ? " doortab--in" : ""}`}>
      <span className="doortab__plate">{tx.label}</span>
      <DoorLink to="/portfolio" uid="t" label="[IT]" title={tx.title} className="doortab__door" />
    </div>
  );
};

export default DoorTab;
