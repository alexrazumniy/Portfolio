/* eslint-disable react/prop-types */
import { Component, lazy, useContext } from "react";
import { ThemeContext } from "../components/context/ThemeProvider.jsx";
import TroubleDoor from "../components/fun/TroubleDoor.jsx";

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
  ua: {
    load: "Цей блок не завантажився.", crash: "Тут щось зламалося.", rest: "Решта сайту працює.", offline: "Схоже, зник інтернет. Перевір з'єднання і спробуй ще раз.", retry: "Спробувати ще раз", reload: "Оновити сторінку",
    page: ["Двері заклинило", "Сторінка не відчинилася. Таке буває, коли інтернет спіткнувся."], pageCrash: ["Двері злетіли із завіс", "На цій сторінці щось зламалося. Решта сайту працює."], pageOffline: ["За дверима темно", "Схоже, зник інтернет. Перевір з'єднання і спробуй ще раз."],
    note: ["Не працює", "Майстер уже йде"],
  },
  ru: {
    load: "Этот блок не загрузился.", crash: "Здесь что-то сломалось.", rest: "Остальной сайт работает.", offline: "Похоже, пропал интернет. Проверь соединение и попробуй ещё раз.", retry: "Попробовать ещё раз", reload: "Обновить страницу",
    page: ["Дверь заклинило", "Страница не открылась. Так бывает, когда интернет споткнулся."], pageCrash: ["Дверь слетела с петель", "На этой странице что-то сломалось. Остальной сайт работает."], pageOffline: ["За дверью темно", "Похоже, пропал интернет. Проверь соединение и попробуй ещё раз."],
    note: ["Не работает", "Мастер уже идёт"],
  },
  en: {
    load: "This block failed to load.", crash: "Something broke here.", rest: "The rest of the site works.", offline: "You seem to be offline. Check the connection and try again.", retry: "Try again", reload: "Refresh the page",
    page: ["The door is stuck", "This page did not open. It happens when the connection trips over."], pageCrash: ["The door fell off its hinges", "Something broke on this page. The rest of the site works."], pageOffline: ["It is dark behind the door", "You seem to be offline. Check the connection and try again."],
    note: ["Out of order", "Repairs are on the way"],
  },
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

// back — { to, label }: куди можна піти звідси, крім повторної спроби.
// kind: "page" — двері заклинило; "game" — записка на автоматі; інакше — короткий рядок на місці блоку
const LoadFailed = ({ reason, crash = false, onRetry, back, kind, name }) => {
  const { language } = useContext(ThemeContext);
  const tx = TEXT[language] || TEXT.ua;
  const offline = navigator.onLine === false;
  const [title, text] = offline ? tx.pageOffline : crash ? tx.pageCrash : tx.page;
  const page = kind === "page";
  const Box = page ? "main" : "div";
  return (
    <Box className={page ? "section trouble_page" : undefined}>
      <div className="load_failed" role="alert">
        {page && <><TroubleDoor variant="stuck" sign={offline ? "···" : "ОЙ"} /><h1 className="load_failed__title">{title}</h1></>}
        {kind === "game" && <div className="load_failed__note"><small>{name}</small><b>{tx.note[0]}</b><span>{tx.note[1]}</span></div>}
        <p>{page ? text : offline ? tx.offline : `${crash ? tx.crash : tx.load} ${tx.rest}`}</p>
        <div className="load_failed__acts">
          <button type="button" onClick={onRetry || (() => window.location.reload())}>{onRetry ? tx.retry : tx.reload}</button>
          {back && <a href={`#${back.to}`}>{back.label}</a>}
        </div>
        {reason && <small className="load_failed__why">{reason}</small>}
      </div>
    </Box>
  );
};

const orElse = (load, onFail) => lazy(() => loadOrRetry(load).catch((err) => { console.error(err); return onFail(err); }));
const failed = async (err) => {
  const reason = await reasonOf(err);
  return { default: () => <LoadFailed reason={reason} /> };
};

// Запобіжник: що б не впало всередині, решта сторінки лишається живою.
// silent — нічого не показуємо (прикраси); onRetry — дія кнопки «Спробувати ще раз» (після другої невдачі вона оновлює сторінку)
export class Guard extends Component {
  state = { error: null, reason: "", tries: 0 };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(err) {
    console.error(err);
    this.props.onError?.(err);
    if (!this.props.silent) reasonOf(err).then((reason) => this.setState({ reason }));
  }
  // збій поза React (анімація гри, таймер, натискання) сюди передають вручну
  fail(err) {
    if (this.state.error) return;
    this.setState({ error: err });
    this.componentDidCatch(err);
  }
  retry = () => {
    if (this.state.tries > 0 || (!this.props.onRetry && CHUNK_FAIL.test(this.state.error?.message || ""))) { window.location.reload(); return; }
    this.props.onRetry?.();
    this.setState(({ tries }) => ({ error: null, reason: "", tries: tries + 1 }));
  };
  render() {
    const { error, reason } = this.state;
    if (!error) return this.props.children;
    if (this.props.silent) return null;
    return <LoadFailed reason={reason} crash={!CHUNK_FAIL.test(error.message || "")} onRetry={this.retry} back={this.props.back} kind={this.props.kind} name={this.props.name} />;
  }
}
const CHUNK_FAIL = /dynamically imported|importing a module|module script|preload CSS|Failed to fetch/i;

// сторінка: один раз перезавантажуємо сайт, далі помилку показує запобіжник навколо сторінок (App.jsx)
export const lazyPage = (load) => lazy(() => loadOrRetry(load).catch((err) => { if (reloadOnce()) return new Promise(() => {}); throw err; }));
// блок усередині сторінки: у застарілій вкладці сайт сам оновлюється до нової версії, інакше — повідомлення на місці блоку
export const lazyBlock = (load) => orElse(load, async (err) => ((await isOutdated()) && reloadOnce() ? new Promise(() => {}) : failed(err)));
// прикраса: просто не показуємо
export const lazyDecor = (load) => orElse(load, () => ({ default: () => null }));
// гра: помилку віддаємо запобіжнику (Guard) навколо неї, щоб можна було спробувати ще раз без оновлення сторінки
export const lazyGame = (load) => lazy(() => loadOrRetry(load).catch(async (err) => {
  if ((await isOutdated()) && reloadOnce()) return new Promise(() => {});
  throw err;
}));
