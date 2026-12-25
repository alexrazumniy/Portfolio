import { useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ThemeContext } from "../context/ThemeProvider";
import DoorLink from "./DoorLink";

// «Моє IT минуле»: маленькі старовинні дверцята збоку під меню; світяться знизу, час від часу прочиняються.
// На телефоні (fab) — дверцята з підписом, закріплені внизу екрана над кнопкою Telegram.
// На самій сторінці «Моє IT минуле» телефонні дверцята стають виходом (на місці кнопки Telegram).
// Клік — скрип, двері відчиняються, і ми заходимо на сторінку «Моє IT минуле».
const TEXT = {
  ua: { label: "IT минуле", title: "Зайти в «Моє IT минуле»" },
  ru: { label: "IT прошлое", title: "Зайти в «Моё IT прошлое»" },
  en: { label: "IT past", title: "Enter “My IT past”" },
};

const EXIT = {
  ua: { label: "Вийти", title: "Вийти з «Моє IT минуле»" },
  ru: { label: "Выйти", title: "Выйти из «Моё IT прошлое»" },
  en: { label: "Exit", title: "Leave “My IT past”" },
};

const DoorTab = ({ fab = false }) => {
  const { language } = useContext(ThemeContext);
  const { pathname } = useLocation();
  const exit = pathname === "/portfolio";
  const texts = exit ? EXIT : TEXT;
  const tx = texts[(language || "ua").slice(0, 2)] || texts.ua;
  const [show, setShow] = useState(false);
  useEffect(() => { const a = setTimeout(() => setShow(true), 1800); return () => clearTimeout(a); }, []);
  if (exit && !fab) return null; // на комп'ютері вихід — на самій сторінці
  const base = fab ? "doorfab" : "doortab";
  return (
    <div className={`${base}${show ? ` ${base}--in` : ""}${exit ? ` ${base}--exit` : ""}`}>
      <DoorLink key={exit ? "exit" : "enter"} back={exit} to={exit ? "/" : "/portfolio"} uid={fab ? "f" : "t"} label={exit ? "[EXIT]" : "[IT]"} title={tx.title} className={`${base}__door`}>
        {fab && <span className="doorfab__label">{tx.label}</span>}
      </DoorLink>
    </div>
  );
};

export default DoorTab;
