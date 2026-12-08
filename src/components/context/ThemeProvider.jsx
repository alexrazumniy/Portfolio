import { createContext, useEffect } from 'react';
import { useTranslation } from "react-i18next";
import { useLocalStorage } from "../utils/useLocalStorage";

export const ThemeContext = createContext();

// Колірні теми сайту. Кольори кожної задані в styles.scss ([data-palette=...])
export const palettes = [
  { id: "meadow", label: "Theme meadow", colors: ["#6fae4e", "#f5cf3e"] },
  { id: "sea", label: "Theme sea", colors: ["#3fa7b5", "#ffc857"] },
  { id: "autumn", label: "Theme autumn", colors: ["#c9772b", "#e8b23a"] },
  { id: "lavender", label: "Theme lavender", colors: ["#8a74c9", "#f2c14e"] },
  { id: "forest", label: "Theme forest", colors: ["#3e8e68", "#d8c25a"] },
];

export const ThemeProvider = (props) => {
  const themes = palettes.map((p) => p.id);
  // Вибрана колірна тема зберігається в localStorage
  const [storedTheme, setCurrentTheme] = useLocalStorage("colorTheme", "meadow");
  const currentTheme = themes.includes(storedTheme) ? storedTheme : "meadow";

  useEffect(() => {
    document.documentElement.dataset.palette = currentTheme;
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
