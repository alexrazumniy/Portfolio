import { useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ThemeContext } from "../context/ThemeProvider";
import DoorLink from "./DoorLink";

// «Моє IT минуле»: маленькі старовинні дверцята збоку під меню; світяться знизу, час від часу прочиняються.
// На телефоні вони без підпису стоять у підвалі (foot), а ще є в мобільному меню.
// На самій сторінці «Моє IT минуле» на телефоні внизу екрана закріплено дверцята-вихід (fab, на місці кнопки Telegram).
// Клік — скрип, двері відчиняються, і ми заходимо на сторінку «Моє IT минуле».
const TEXT = {
  ua: { title: "Зайти в «Моє IT минуле»" },
  ru: { title: "Зайти в «Моё IT прошлое»" },
  en: { title: "Enter “My IT past”" },
};

const EXIT = {
  ua: { label: "Вийти", title: "Вийти з «Моє IT минуле»" },
  ru: { label: "Выйти", title: "Выйти из «Моё IT прошлое»" },
  en: { label: "Exit", title: "Leave “My IT past”" },
};

// вихід від судка веде туди, звідки до нього заходять
const EXIT_JAR = {
  ua: { label: "Вийти", title: "Повернутися в «Моє IT минуле»" },
  ru: { label: "Выйти", title: "Вернуться в «Моё IT прошлое»" },
  en: { label: "Exit", title: "Back to “My IT past”" },
};

const DoorTab = ({ fab = false, foot = false }) => {
  const { language } = useContext(ThemeContext);
  const { pathname } = useLocation();
  const jar = pathname === "/obid";
  const exit = jar || pathname === "/portfolio";
  const texts = jar ? EXIT_JAR : exit ? EXIT : TEXT;
  const tx = texts[(language || "ua").slice(0, 2)] || texts.ua;
  const [show, setShow] = useState(false);
  useEffect(() => { const a = setTimeout(() => setShow(true), 1800); return () => clearTimeout(a); }, []);
  if (exit !== fab) return null; // fab — лише вихід; решта — лише вхід (на комп'ютері вихід — на самій сторінці)
  const base = fab ? "doorfab" : foot ? "doorfoot" : "doortab";
  return (
    <div className={`${base}${show ? ` ${base}--in` : ""}${exit ? ` ${base}--exit` : ""}`}>
      <DoorLink key={exit ? pathname : "enter"} back={exit} to={exit && !jar ? "/" : "/portfolio"} uid={fab ? "f" : foot ? "ft" : "t"} label={exit ? "[EXIT]" : "[IT]"} title={tx.title} className={`${base}__door`}>
        {fab && <span className="doorfab__label">{tx.label}</span>}
      </DoorLink>
    </div>
  );
};

export default DoorTab;
