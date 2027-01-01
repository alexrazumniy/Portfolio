import { useContext } from "react";
import { Link } from "react-router-dom";
import { ThemeContext } from "../context/ThemeProvider";
import TroubleDoor from "../fun/TroubleDoor";

// адреса з помилкою чи застаріле посилання. Такий самий жарт, без скриптів, — у public/404.html
const UI = {
  ua: ["404: за цими дверима стіна", "Сторінки з такою адресою немає. Можна постукати, але краще піти іншими дверима.", "На головну", "До ігор"],
  ru: ["404: за этой дверью стена", "Страницы с таким адресом нет. Можно постучать, но лучше пойти через другую дверь.", "На главную", "К играм"],
  en: ["404: behind this door is a wall", "There is no page at this address. You can knock, but another door is a better bet.", "Home page", "To the games"],
};

const NotFound = () => {
  const { language } = useContext(ThemeContext);
  const [title, text, home, games] = UI[language] || UI.ua;
  return (
    <main className="section trouble_page">
      <div className="load_failed">
        <TroubleDoor />
        <h1 className="load_failed__title">{title}</h1>
        <p>{text}</p>
        <div className="load_failed__acts"><Link to="/" className="is-main">{home}</Link><Link to="/games">{games}</Link></div>
      </div>
    </main>
  );
};

export default NotFound;
