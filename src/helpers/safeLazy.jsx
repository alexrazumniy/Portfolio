/* eslint-disable react/prop-types */
import { Component, lazy, useContext } from "react";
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

const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });

// чи виклали нову версію сайту, поки ця вкладка була відкрита: порівнюємо головний файл коду
const ENTRY = /assets\/index-[^"'/]+\.js/;
const isOutdated = async () => {
  const mine = [...document.scripts].map((s) => s.src.match(ENTRY)?.[0]).find(Boolean);
  if (!mine) return false;
  try {
    const res = await fetch(window.location.pathname, { cache: "no-store" });
    const live = res.ok && (await res.text()).match(ENTRY)?.[0];
    return Boolean(live) && live !== mine;
  } catch { return false; }
};

// Кілька спроб: короткий обрив зв'язку чи момент перемикання версій минають самі.
// Якщо вкладка застаріла, її файлів на сервері вже немає, тож повторювати немає сенсу.
const PAUSES = [0, 1500, 4000];
const loadOrRetry = async (load) => {
  let error;
  try { return await load(); } catch (err) { error = err; }
  for (const pause of PAUSES) {
    if (await isOutdated()) throw error;
    await wait(pause);
    await refreshCache(error);
    try { return await load(); } catch (err) { error = err; }
  }
  throw error;
};

// Не частіше ніж раз на хвилину, щоб не зациклитись. Місце на сторінці запам'ятовуємо.
const SPOT = "reloadSpot";
const reloadOnce = () => {
  try {
    if (Date.now() - Number(sessionStorage.getItem("chunkReload") || 0) < 60000) return false;
    sessionStorage.setItem("chunkReload", String(Date.now()));
    sessionStorage.setItem(SPOT, JSON.stringify({ hash: window.location.hash, y: window.scrollY }));
  } catch { return false; }
  window.location.reload();
  return true;
};

// після такого перезавантаження повертаємо людину туди, де вона була, щойно сторінка набере висоту
export const restoreSpot = () => {
  let spot;
  try { spot = JSON.parse(sessionStorage.getItem(SPOT)); sessionStorage.removeItem(SPOT); } catch { return; }
  if (!spot?.y || spot.hash !== window.location.hash) return;
  const until = Date.now() + 5000;
  const stop = () => { clearInterval(timer); ["wheel", "touchstart", "keydown", "pointerdown"].forEach((t) => window.removeEventListener(t, stop)); };
  const timer = setInterval(() => {
    const ready = document.documentElement.scrollHeight - window.innerHeight >= spot.y;
    if (ready && window.location.hash === spot.hash) window.scrollTo({ top: spot.y, behavior: "instant" });
    if (ready || Date.now() > until) stop();
  }, 100);
  ["wheel", "touchstart", "keydown", "pointerdown"].forEach((t) => window.addEventListener(t, stop, { passive: true }));
};

const TEXT = {
  ua: ["Цей блок не завантажився.", "Оновити сторінку"],
  ru: ["Этот блок не загрузился.", "Обновить страницу"],
  en: ["This block failed to load.", "Refresh the page"],
};

// Коротка причина збою: її видно на екрані, тож людина може просто надіслати знімок.
const reasonOf = async (err) => {
  const url = (String(err?.message || "").match(/https?:\/\/[^\s'"]+/) || [])[0];
  const file = url ? url.split("/").pop() : "";
  let what = `${err?.name || "Error"}: ${String(err?.message || err).replace(/https?:\/\/\S+/g, "").trim().slice(0, 90)}`;
  if (navigator.onLine === false) what = "offline";
  else if (url) {
    try {
      const res = await fetch(url, { cache: "no-store" });
      const type = (res.headers.get("content-type") || "").split(";")[0];
      if (!res.ok || !type.includes("javascript")) what = `HTTP ${res.status} ${type}`;
      else what = `HTTP 200, ${what}`;
    } catch (e) { what = `fetch: ${e.message}`.slice(0, 90); }
  }
  const version = [...document.scripts].map((s) => s.src.match(/index-([^"'/]+)\.js/)?.[1]).find(Boolean) || "?";
  const browser = (navigator.userAgent.match(/(SamsungBrowser|Firefox|Chrome|Version)\/[\d]+/) || ["?"])[0];
  const os = (navigator.userAgent.match(/Android [\d.]+|iPhone OS [\d_]+|Windows NT [\d.]+|Mac OS X/) || ["?"])[0];
  return [what, file, version, browser, os].filter(Boolean).join(" · ");
};

const LoadFailed = ({ reason }) => {
  const { language } = useContext(ThemeContext);
  const [text, button] = TEXT[language] || TEXT.ua;
  return (
    <div className="load_failed" role="alert">
      <p>{text}</p>
      <button type="button" onClick={() => window.location.reload()}>{button}</button>
      {reason && <small className="load_failed__why">{reason}</small>}
    </div>
  );
};

const orElse = (load, onFail) => lazy(() => loadOrRetry(load).catch((err) => { console.error(err); return onFail(err); }));
const failed = async (err) => {
  const reason = await reasonOf(err);
  return { default: () => <LoadFailed reason={reason} /> };
};

// блок завантажився, але впав під час роботи: решта сторінки лишається живою
export class Guard extends Component {
  state = { reason: "" };
  static getDerivedStateFromError() { return { reason: "…" }; }
  componentDidCatch(err) { console.error(err); reasonOf(err).then((reason) => this.setState({ reason })); }
  render() { return this.state.reason ? <LoadFailed reason={this.state.reason} /> : this.props.children; }
}

// сторінка: один раз перезавантажуємо сайт, далі — повідомлення з кнопкою
export const lazyPage = (load) => orElse(load, (err) => (reloadOnce() ? new Promise(() => {}) : failed(err)));
// блок усередині сторінки: у застарілій вкладці сайт сам оновлюється до нової версії, інакше — повідомлення на місці блоку
export const lazyBlock = (load) => orElse(load, async (err) => ((await isOutdated()) && reloadOnce() ? new Promise(() => {}) : failed(err)));
// прикраса: просто не показуємо
export const lazyDecor = (load) => orElse(load, () => ({ default: () => null }));
