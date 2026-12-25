import { lazy, useContext } from "react";
import { ThemeContext } from "../components/context/ThemeProvider.jsx";

// Надійне довантаження шматків сайту. Якщо файл не завантажився (обрив зв'язку, щойно викладено
// нову версію, у кеші браузера зіпсована копія), решта сторінки має лишитися живою.

const CODE = /\/assets\/[^?#]+\.(js|css)$/;

// браузер міг запам'ятати замість файлу сторінку помилки — перечитуємо файли коду повз кеш
const refreshCache = (err) => {
  const named = String(err?.message || "").match(/https?:\/\/[^\s'"]+/g) || [];
  const used = performance.getEntriesByType("resource").map((r) => r.name);
  const urls = [...new Set([...named, ...used])].filter((u) => u.startsWith(window.location.origin) && CODE.test(u));
  return Promise.all(urls.map((u) => fetch(u, { cache: "reload" }).catch(() => {})));
};

const loadOrRetry = async (load) => {
  try {
    return await load();
  } catch (err) {
    await refreshCache(err);
    return load();
  }
};

// Після нового деплою старих файлів на сервері вже немає: допоможе лише перезавантаження.
// Не частіше ніж раз на хвилину, щоб не зациклитись.
const reloadOnce = () => {
  try {
    if (Date.now() - Number(sessionStorage.getItem("chunkReload") || 0) < 60000) return false;
    sessionStorage.setItem("chunkReload", String(Date.now()));
  } catch { return false; }
  window.location.reload();
  return true;
};

const TEXT = {
  ua: ["Цей блок не завантажився.", "Оновити сторінку"],
  ru: ["Этот блок не загрузился.", "Обновить страницу"],
  en: ["This block failed to load.", "Refresh the page"],
};
const LoadFailed = () => {
  const { language } = useContext(ThemeContext);
  const [text, button] = TEXT[language] || TEXT.ua;
  return (
    <div className="load_failed" role="alert">
      <p>{text}</p>
      <button type="button" onClick={() => window.location.reload()}>{button}</button>
    </div>
  );
};

const orElse = (load, onFail) => lazy(() => loadOrRetry(load).catch((err) => { console.error(err); return onFail(); }));

// сторінка: один раз перезавантажуємо сайт, далі — повідомлення з кнопкою
export const lazyPage = (load) => orElse(load, () => (reloadOnce() ? new Promise(() => {}) : { default: LoadFailed }));
// блок усередині сторінки: повідомлення на його місці
export const lazyBlock = (load) => orElse(load, () => ({ default: LoadFailed }));
// прикраса: просто не показуємо
export const lazyDecor = (load) => orElse(load, () => ({ default: () => null }));
