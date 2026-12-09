import { createContext, useEffect } from 'react';
import { useTranslation } from "react-i18next";
import { useLocalStorage } from "../utils/useLocalStorage";
import { smoothTheme } from "../utils/smoothTheme";

export const ThemeContext = createContext();

// Колірні теми сайту. Кольори кожної задані в styles.scss ([data-palette=...])

export const palettes = [
  { id: "meadow", label: "Theme meadow", colors: ["#4f9a2c", "#ffc812"] },
  { id: "sea", label: "Theme sea", colors: ["#0f86a8", "#ff9a1f"] },
  { id: "autumn", label: "Theme autumn", colors: ["#d2571a", "#f2a900"] },
  { id: "lavender", label: "Theme lavender", colors: ["#6f4ad8", "#ffbf1f"] },
  { id: "berry", label: "Theme berry", colors: ["#d12c6a", "#ffb020"] },
  { id: "indigo", label: "Theme indigo", colors: ["#2f4fe0", "#ff7a1a"] },
  { id: "coral", label: "Theme coral", colors: ["#e8413c", "#13b8a6"] },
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
