import { useState, useContext, useRef, useEffect } from "react";
import { ThemeContext } from "./context/ThemeProvider.jsx";
import { playHover, playClick } from "./utils/sound.jsx";
import flag_en from "../assets/icons/flag_en.svg";
import flag_ua from "../assets/icons/flag_ua.svg";
import flag_ru from "../assets/icons/flag_ru.svg";

// Перемикач мови: плавний випадаючий список.
const languages = [
    { id: "ua", code: "UA", label: "Українська", flag: flag_ua },
    { id: "en", code: "EN", label: "English", flag: flag_en },
    { id: "ru", code: "RU", label: "Русский", flag: flag_ru },
];

const ToggleLang = () => {
    const [isOpen, setOpen] = useState(false);
    const { changeLanguage, language: currentLanguage } = useContext(ThemeContext);
    const ref = useRef(null);
    const current = languages.find((l) => l.id === (currentLanguage || "ua").slice(0, 2)) || languages[0];

    useEffect(() => {
        const close = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        };
        const onKey = (e) => e.key === "Escape" && setOpen(false);
        document.addEventListener("click", close);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("click", close);
            document.removeEventListener("keydown", onKey);
        };
    }, []);

    const pick = (id) => {
        playClick();
        if (id !== current.id) changeLanguage(id);
        setOpen(false);
    };

    return (
        <div ref={ref} className={`lang_select ${isOpen ? "is-open" : ""}`}>
            <button
                type="button"
                className="lang_select__btn"
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                onClick={() => {
                    playClick();
                    setOpen((o) => !o);
                }}
            >
                <img src={current.flag} alt="" />
                <span>{current.code}</span>
                <i className="lang_select__chevron" aria-hidden="true" />
            </button>
            <ul className="lang_select__list" role="listbox" aria-hidden={!isOpen}>
                {languages.map((l, i) => (
                    <li key={l.id} role="option" aria-selected={l.id === current.id} style={{ "--i": i }}>
                        <button
                            type="button"
                            tabIndex={isOpen ? 0 : -1}
                            className={`lang_select__item ${l.id === current.id ? "is-current" : ""}`}
                            onMouseEnter={() => playHover(i)}
                            onClick={() => pick(l.id)}
                        >
                            <img src={l.flag} alt="" />
                            <span>{l.label}</span>
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default ToggleLang;
