/* eslint-disable react/prop-types */
import { useContext, useEffect, useRef, useState } from "react";
import { ThemeContext } from "../context/ThemeProvider";

// Два ярлички у лівому верхньому куті: погода й якість повітря (Харків).
// При наведенні (на телефоні — при дотику) відкривається віджет. Дані — безкоштовні API Open-Meteo без ключа.
const HOME = { lat: 49.9935, lon: 36.2304 }; // Харків — коли місце відвідувача невідоме
const weatherUrl = ({ lat, lon }) => `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day&daily=temperature_2m_max,temperature_2m_min&wind_speed_unit=ms&forecast_days=1&timezone=auto`;
const airUrl = ({ lat, lon }) => `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=european_aqi,pm10,pm2_5,nitrogen_dioxide,ozone&timezone=auto`;
const CACHE_MS = 10 * 60 * 1000;

const DENIED_KEY = "sky_geo_denied";
const PLACE_KEY = "sky_place";

// збережений вибір відвідувача («показувати моє місце») — сам нічого не запитуємо
const savedPlace = () => {
  try { return JSON.parse(localStorage.getItem(PLACE_KEY) || "null"); } catch (e) { return null; }
};
const store = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* ignore */ } };

// дозвіл браузера питаємо лише після кліку на кнопку; відмова запам'ятовується
const askPlace = () => new Promise((resolve) => {
  if (!navigator.geolocation) return resolve({ error: true });
  navigator.geolocation.getCurrentPosition(
    (pos) => resolve({ lat: Math.round(pos.coords.latitude * 100) / 100, lon: Math.round(pos.coords.longitude * 100) / 100 }),
    (e) => resolve({ error: true, denied: e.code === 1 }),
    { timeout: 10000, maximumAge: 3600000 },
  );
});

const placeName = (pl, lang) => {
  const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${pl.lat}&longitude=${pl.lon}&localityLanguage=${lang === "ua" ? "uk" : lang}`;
  return load(`sky_n_${pl.lat}_${pl.lon}_${lang}`, url).then((d) => d.city || d.locality || null).catch(() => null);
};

const levels = [
  { max: 20, key: "AQI good", color: "#50f0e6" },
  { max: 40, key: "AQI fair", color: "#50ccaa" },
  { max: 60, key: "AQI moderate", color: "#f0e641" },
  { max: 80, key: "AQI poor", color: "#ff5050" },
  { max: 100, key: "AQI very poor", color: "#960032" },
  { max: Infinity, key: "AQI extremely poor", color: "#7d2181" },
];

// код погоди WMO → [ключ перекладу, емодзі вдень, емодзі вночі]
const sky = (code, day) => {
  if (code === 0) return ["Sky clear", day ? "☀️" : "🌙"];
  if (code <= 2) return ["Sky partly", day ? "🌤️" : "☁️"];
  if (code === 3) return ["Sky cloudy", "☁️"];
  if (code <= 48) return ["Sky fog", "🌫️"];
  if (code <= 57) return ["Sky drizzle", "🌦️"];
  if (code <= 67) return ["Sky rain", "🌧️"];
  if (code <= 77) return ["Sky snow", "❄️"];
  if (code <= 82) return ["Sky showers", "🌧️"];
  if (code <= 86) return ["Sky snow", "🌨️"];
  return ["Sky thunder", "⛈️"];
};

const load = (name, url) => {
  try {
    const c = JSON.parse(sessionStorage.getItem(name) || "null");
    if (c && Date.now() - c.at < CACHE_MS) return Promise.resolve(c.data);
  } catch (e) { /* кеш недоступний — не страшно */ }
  return fetch(url).then((r) => {
    if (!r.ok) throw new Error(r.statusText);
    return r.json();
  }).then((data) => {
    try { sessionStorage.setItem(name, JSON.stringify({ at: Date.now(), data })); } catch (e) { /* ignore */ }
    return data;
  });
};

const deg = (n) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(Math.round(n))}°`;

const Chip = ({ id, open, setOpen, icon, value, label, children }) => {
  const isOpen = open === id;
  const touch = useRef(false);
  return (
    <div
      className={`sky_chip${isOpen ? " is-open" : ""}`}
      onMouseEnter={(e) => e.nativeEvent.pointerType !== "touch" && setOpen(id)}
      onMouseLeave={() => setOpen((o) => (o === id ? null : o))}
    >
      <button
        type="button"
        className="sky_chip__btn"
        aria-expanded={isOpen}
        aria-label={label}
        onPointerDown={(e) => { touch.current = e.pointerType !== "mouse"; }}
        onClick={() => setOpen((o) => (o === id && touch.current ? null : id))}
        onFocus={(e) => e.target.matches(":focus-visible") && setOpen(id)}
      >
        <span className="sky_chip__icon" aria-hidden="true">{icon}</span>
        <span className="sky_chip__value">{value}</span>
      </button>
      {isOpen && <div className="sky_card" role="status">{children}</div>}
    </div>
  );
};

const SkyWidgets = () => {
  const { t, language } = useContext(ThemeContext);
  const [weather, setWeather] = useState(null);
  const [air, setAir] = useState(null);
  const [failed, setFailed] = useState({ w: false, a: false });
  const [open, setOpen] = useState(null);
  const [place, setPlace] = useState(savedPlace); // null — Харків (за замовчуванням)
  const [denied, setDenied] = useState(() => !!localStorage.getItem(DENIED_KEY));
  const [busy, setBusy] = useState(false);
  const [city, setCity] = useState(null);
  const root = useRef(null);

  const useMyPlace = () => {
    setBusy(true);
    askPlace().then((r) => {
      setBusy(false);
      if (r.error) {
        if (r.denied) { store(DENIED_KEY, "1"); setDenied(true); }
        return;
      }
      store(PLACE_KEY, JSON.stringify(r));
      setWeather(null); setAir(null); setFailed({ w: false, a: false });
      setPlace(r);
    });
  };
  const useHome = () => {
    store(PLACE_KEY, null);
    setWeather(null); setAir(null); setFailed({ w: false, a: false });
    setPlace(null);
  };

  useEffect(() => {
    let alive = true;
    const pl = place || HOME;
    const k = `${pl.lat}_${pl.lon}`;
    load(`sky_w_${k}`, weatherUrl(pl)).then((d) => alive && setWeather(d)).catch(() => alive && setFailed((f) => ({ ...f, w: true })));
    load(`sky_a_${k}`, airUrl(pl)).then((d) => alive && setAir(d.current)).catch(() => alive && setFailed((f) => ({ ...f, a: true })));
    return () => { alive = false; };
  }, [place]);

  useEffect(() => {
    setCity(null);
    if (!place) return undefined;
    let alive = true;
    placeName(place, language).then((n) => alive && setCity(n));
    return () => { alive = false; };
  }, [place, language]);

  // дотик поза віджетом або Esc — закрити
  useEffect(() => {
    const out = (e) => root.current && !root.current.contains(e.target) && setOpen(null);
    const esc = (e) => e.key === "Escape" && setOpen(null);
    document.addEventListener("pointerdown", out);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", out); document.removeEventListener("keydown", esc); };
  }, []);

  const cur = weather?.current;
  const [skyKey, skyIcon] = cur ? sky(cur.weather_code, cur.is_day) : ["", "🌡️"];
  const aqi = air ? Math.round(air.european_aqi) : null;
  const level = aqi !== null ? levels.find((l) => aqi <= l.max) : null;
  const where = !place ? t("Kharkiv") : city || t("Your location");
  const placeBtn = place ? (
    <button type="button" className="sky_card__link" onClick={useHome}>{t("Show Kharkiv")}</button>
  ) : denied ? null : (
    <button type="button" className="sky_card__link" onClick={useMyPlace} disabled={busy}>{busy ? t("Loading") : t("Show my location")}</button>
  );
  const wait = (bad) => <p className="sky_card__note">{t(bad ? "Sky error" : "Loading")}</p>;

  return (
    <aside className="sky" ref={root} aria-label={t("Sky widgets")}>
      <Chip id="w" open={open} setOpen={setOpen} icon={skyIcon} value={cur ? deg(cur.temperature_2m) : "…"} label={t("Weather now")}>
        <h3 className="sky_card__title">{t("Weather now")}: {where}</h3>
        {!cur ? wait(failed.w) : (
          <>
            <div className="sky_card__main">
              <span className="sky_card__big">{skyIcon}</span>
              <div>
                <strong className="sky_card__temp">{deg(cur.temperature_2m)}C</strong>
                <p>{t(skyKey)}</p>
              </div>
            </div>
            <ul className="sky_card__list">
              <li>{t("Feels like")}: {deg(cur.apparent_temperature)}</li>
              <li>{t("Today")}: {deg(weather.daily.temperature_2m_min[0])} … {deg(weather.daily.temperature_2m_max[0])}</li>
              <li>{t("Wind")}: {Math.round(cur.wind_speed_10m)} {t("m/s")}</li>
              <li>{t("Humidity")}: {Math.round(cur.relative_humidity_2m)}%</li>
            </ul>
            <p className="sky_card__source">{t("Weather source")}</p>
            {placeBtn}
          </>
        )}
      </Chip>
      <Chip
        id="a" open={open} setOpen={setOpen} label={t("Air quality now")}
        icon={<i className="sky_dot" style={{ background: level ? level.color : "#bbb" }} />}
        value={aqi !== null ? `AQI ${aqi}` : "AQI …"}
      >
        <h3 className="sky_card__title">{t("Air quality now")}: {where}</h3>
        {!air ? wait(failed.a) : (
          <>
            <div className="sky_card__main">
              <span className="sky_card__index" style={{ background: level.color }}>{aqi}</span>
              <div>
                <strong>{t(level.key)}</strong>
                <p>{t("European AQI")}</p>
              </div>
            </div>
            <ul className="sky_card__list">
              <li>PM2.5: {air.pm2_5} µg/m³</li>
              <li>PM10: {air.pm10} µg/m³</li>
              <li>NO₂: {air.nitrogen_dioxide} µg/m³</li>
              <li>O₃: {air.ozone} µg/m³</li>
            </ul>
            <p className="sky_card__source">{t("Air quality source")}</p>
            {placeBtn}
          </>
        )}
      </Chip>
    </aside>
  );
};

export default SkyWidgets;
