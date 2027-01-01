import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { ThemeProvider } from "./components/context/ThemeProvider";
import "./i18n";
import { Guard } from "./helpers/safeLazy";
import { startCopyGuard } from "./helpers/copyGuard";
import "./styles/styles.scss";

// другорядні шрифти з index.html: спершу media="print", щоб не затримувати показ сторінки
document.querySelectorAll("link[data-late-font]").forEach((link) => { link.media = "all"; });

startCopyGuard();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider>
        {/* останній запобіжник: впала сама шапка чи меню — замість порожнього екрана видно пояснення */}
        <Guard kind="page"><App /></Guard>
    </ThemeProvider >
  </React.StrictMode>
);
