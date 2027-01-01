import { useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ThemeContext } from "../context/ThemeProvider";
import { EXIT_LABEL, ROOMS, exitOf, isInRoom } from "../../helpers/rooms";
import DoorLink from "./DoorLink";

// Маленькі старовинні дверцята: «Моє IT минуле» (room="it") та «Ігрова кімната» (room="games").
// На комп'ютері висять під шапкою праворуч, на телефоні без підпису стоять у підвалі (foot), а ще є в мобільному меню.
// У самих кімнатах на телефоні внизу екрана закріплено дверцята-вихід (fab, на місці кнопки Telegram).
// Клік — скрип, двері відчиняються, і ми заходимо.
const DoorTab = ({ room = "it", fab = false, foot = false }) => {
  const { language } = useContext(ThemeContext);
  const { pathname } = useLocation();
  const lang = (language || "ua").slice(0, 2);
  const say = (texts) => texts[lang] || texts.ua;
  const [show, setShow] = useState(false);
  useEffect(() => { const a = setTimeout(() => setShow(true), 1800); return () => clearTimeout(a); }, []);

  const exit = exitOf(pathname);
  if (fab) {
    if (!exit) return null;
    return (
      <div className={`doorfab doorfab--exit${show ? " doorfab--in" : ""}`}>
        <DoorLink key={pathname} back to={exit.to} uid="f" label="[EXIT]" title={say(exit.title)} className="doorfab__door">
          <span className="doorfab__label">{say(EXIT_LABEL)}</span>
        </DoorLink>
      </div>
    );
  }
  // у підвалі кімнат місце дверцят займає вихід; на комп'ютері ховаємо лише дверцята кімнати, у якій ми вже є
  if (foot ? exit : isInRoom(room, pathname)) return null;
  const base = foot ? "doorfoot" : "doortab";
  const { to, sign, enter } = ROOMS[room];
  return (
    <div className={`${base} ${base}--${room}${show ? ` ${base}--in` : ""}`}>
      <DoorLink to={to} uid={`${foot ? "ft" : "t"}-${room}`} label={say(sign)} title={say(enter)} className={`${base}__door`} />
    </div>
  );
};

export default DoorTab;
