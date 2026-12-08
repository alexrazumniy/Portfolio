import { createContext } from 'react';
import { useTranslation } from "react-i18next";
import { useLocalStorage } from "../utils/useLocalStorage";

export const ThemeContext = createContext();

export const ThemeProvider = (props) => {
  const themes = ['theme-1', 'theme-2', 'theme-3', 'theme-4', 'theme-5'];
  // Вибрана колірна тема зберігається в localStorage
  const [currentTheme, setCurrentTheme] = useLocalStorage("colorTheme", "");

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
