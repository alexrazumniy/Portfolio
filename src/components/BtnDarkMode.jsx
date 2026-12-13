import { useEffect, useRef } from "react";
import { useLocalStorage } from "./utils/useLocalStorage";

import detectDarkMode from "./utils/detectDarkMode";
import { smoothTheme } from "./utils/smoothTheme";

import sun from "../assets/icons/sun.svg";
import moon from "../assets/icons/moon.svg";

const BtnDarkMode = () => {
  const [darkMode, setDarkMode] = useLocalStorage("darkMode", detectDarkMode());

  // const btnRef = useRef(null);

  useEffect(() => {
    const want = darkMode === "dark";
    if (document.body.classList.contains("dark") === want) return;
    smoothTheme(() => document.body.classList.toggle("dark", want), true);
  }, [darkMode]);

  useEffect(() => {
    window
      .matchMedia("(prefers-color-scheme: dark)")
      .addEventListener("change", (event) => {
        const newColorScheme = event.matches ? "dark" : "light";
        setDarkMode(newColorScheme);
      });
  }, [setDarkMode]);

  const toggleDarkMode = () => {
    setDarkMode((currentValue) => {
      return currentValue === "light" ? "dark" : "light";
    });
  };

  const btnNormal = "dark-mode-btn";
  const btnActive = "dark-mode-btn dark-mode-btn--active";

  return (
    <button
      // ref={btnRef}
      className={darkMode === "dark" ? btnActive : btnNormal}
      onClick={toggleDarkMode}
    >
      <img src={sun} alt="Light mode" className="dark-mode-btn__icon" />
      <img src={moon} alt="Dark mode" className="dark-mode-btn__icon" />
    </button>
  );
};

export default BtnDarkMode;
