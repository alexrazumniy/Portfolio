import { createContext, useEffect } from 'react';
import { useTranslation } from "react-i18next";
import { useLocalStorage } from "../utils/useLocalStorage";
import { smoothTheme } from "../utils/smoothTheme";

export const ThemeContext = createContext();

// Колірні теми сайту. Кольори кожної задані в styles.scss ([data-palette=...])

export const palettes = [
  { id: "meadow", label: "Theme meadow", colors: ["#6fae4e", "#f5cf3e"] },
  { id: "sea", label: "Theme sea", colors: ["#2f9bb0", "#ffb347"] },
  { id: "autumn", label: "Theme autumn", colors: ["#d0742a", "#e3a32b"] },
  { id: "lavender", label: "Theme lavender", colors: ["#8a6fd1", "#f2c14e"] },
  { id: "berry", label: "Theme berry", colors: ["#c4457a", "#f0b44c"] },
];

export const ThemeProvider = (props) => {
  const themes = palettes.map((p) => p.id);
  // Вибрана колірна тема зберігається в localStorage
  const [storedTheme, setCurrentTheme] = useLocalStorage("colorTheme", "meadow");
  const currentTheme = themes.includes(storedTheme) ? storedTheme : "meadow";

  useEffect(() => {
    if (document.documentElement.dataset.palette === currentTheme) return;
    smoothTheme(() => { document.documentElement.dataset.palette = currentTheme; });
  }, [currentTheme]);

  const changeTheme = (theme) => {
    setCurrentTheme(theme);
  };

  const { t, i18n } = useTranslation();

  const changeLanguage = (language) => {
    i18n.changeLanguage(language);
  }

  return (
    <ThemeContext.Provider value={{ currentTheme, themes, changeTheme, t, changeLanguage, language: i18n.language }}>
      {props.children}
    </ThemeContext.Provider>
  );
};
