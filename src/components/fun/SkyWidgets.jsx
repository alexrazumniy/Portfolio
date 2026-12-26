/* eslint-disable react/prop-types */
import { useContext, useEffect, useRef, useState } from "react";
import { ThemeContext } from "../context/ThemeProvider";
import ClockCalendar from "./ClockCalendar";
import { AirGauge, WeatherIcon } from "./SkyIcons";

// Ярлички у лівому верхньому куті: годинник із календарем, погода й якість повітря (Харків).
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

const GEO_URL = (q, lang) => `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=${lang === "ua" ? "uk" : lang}&format=json`;

// основні міста України — показуємо, поки нічого не введено (координати округлено; назви перекладаються через t)
const CITIES = [
  ["Kyiv", 50.45, 30.52], ["Kharkiv", 49.99, 36.23], ["Odesa", 46.48, 30.73], ["Dnipro", 48.46, 35.05],
  ["Lviv", 49.84, 24.03], ["Zaporizhzhia", 47.84, 35.14], ["Kryvyi Rih", 47.91, 33.39], ["Vinnytsia", 49.23, 28.47],
  ["Poltava", 49.59, 34.55], ["Chernihiv", 51.49, 31.29], ["Sumy", 50.91, 34.80], ["Uzhhorod", 48.62, 22.29],
];

// рядок пошуку міста за назвою (геокодинг Open-Meteo) + «моє місце» і «Харків»
const PlaceSearch = ({ lang, t, place, denied, busy, onPick, onMine, onHome }) => {
  const [q, setQ] = useState("");
  const [found, setFound] = useState(null);
  const [failed, setFailed] = useState(false);
  const [focus, setFocus] = useState(false);
  const input = useRef(null);
  const enter = useRef(false); // Enter натиснуто раніше, ніж прийшли підказки

  // основні міста, що збігаються з введеним, — одразу, без очікування мережі
  const local = (name) => CITIES
    .map(([key, latitude, longitude]) => ({ id: key, name: t(key), latitude, longitude }))
    .filter((c) => c.name.toLowerCase().startsWith(name.toLowerCase()));
  useEffect(() => {
    const name = q.trim();
    enter.current = false;
    setFailed(false);
    if (name.length < 2) { setFound(null); return undefined; }
    const main = local(name);
    setFound(main.length ? main : null);
    const ctl = new AbortController();
    const id = setTimeout(() => {
      fetch(GEO_URL(name, lang), { signal: ctl.signal })
        .then((r) => { if (!r.ok) throw new Error(r.statusText); return r.json(); })
        .then((d) => {
          const near = (r) => main.some((c) => Math.abs(c.latitude - r.latitude) < 0.2 && Math.abs(c.longitude - r.longitude) < 0.2);
          const list = [...main, ...(d.results || []).filter((r) => !near(r))];
          if (enter.current && list.length) pick(list[0]);
          else setFound(list);
        })
        .catch((e) => { if (e.name !== "AbortError" && !main.length) setFailed(true); });
    }, 300);
    return () => { clearTimeout(id); ctl.abort(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, lang]);
  const pick = (r) => { setQ(""); setFound(null); input.current?.focus(); onPick({ lat: Math.round(r.latitude * 100) / 100, lon: Math.round(r.longitude * 100) / 100, name: r.name }); };
  // Enter обирає перше місто зі списку
  const onKeyDown = (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    if (found?.length) pick(found[0]);
    else enter.current = true;
  };
  return (
    <div className="sky_search">
      <input
        ref={input} onFocus={() => setFocus(true)} onBlur={() => setTimeout(() => setFocus(false), 150)}
        className="sky_search__input" type="search" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKeyDown}
        placeholder={t("Search city")} aria-label={t("Search city")} autoComplete="off"
      />
      {!found && focus && q.trim().length < 2 && (
        <ul className="sky_search__list sky_search__cities">
          {CITIES.map(([key, lat, lon]) => (
            <li key={key}><button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => pick({ latitude: lat, longitude: lon, name: t(key) })}>{t(key)}</button></li>
          ))}
        </ul>
      )}
      {failed && <p className="sky_card__note">{t("Sky error")}</p>}
      {found && (
        <ul className="sky_search__list">
          {found.length === 0 && <li className="sky_search__none">{t("City not found")}</li>}
          {found.map((r) => (
            <li key={r.id}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(r)}>
                {r.name}<small>{[r.admin1, r.country].filter(Boolean).join(", ")}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="sky_search__links">
        {!denied && <button type="button" className="sky_card__link" onClick={onMine} disabled={busy}>{busy ? t("Loading") : t("Show my location")}</button>}
        {place && <button type="button" className="sky_card__link" onClick={onHome}>{t("Show Kharkiv")}</button>}
      </div>
    </div>
  );
};

const levels = [
  { max: 20, key: "AQI good", color: "#3fc1b0" },
  { max: 40, key: "AQI fair", color: "#58b947" },
  { max: 60, key: "AQI moderate", color: "#f2cf1d" },
  { max: 80, key: "AQI poor", color: "#ef5b3c" },
  { max: 100, key: "AQI very poor", color: "#8e1b46" },
  { max: Infinity, key: "AQI extremely poor", color: "#7d2181" },
];
// межі рівнів європейського індексу для кожної речовини, µg/m³
const POLLUTANTS = [
  ["PM2.5", "pm2_5", [10, 20, 25, 50, 75]],
  ["PM10", "pm10", [20, 40, 50, 100, 150]],
  ["NO₂", "nitrogen_dioxide", [40, 90, 120, 230, 340]],
  ["O₃", "ozone", [50, 100, 130, 240, 380]],
];
// значення → [рівень 0…5, заповнення смужки у %]: кожен рівень займає п'яту частину
const grade = (v, lim) => {
  const i = lim.findIndex((l) => v <= l);
  if (i < 0) return [5, 100];
  const from = i ? lim[i - 1] : 0;
  return [i, Math.max(4, (i + (v - from) / (lim[i] - from)) * 20)];
};

// код погоди WMO → [ключ перекладу, вид значка]
const sky = (code) => {
  if (code === 0) return ["Sky clear", "clear"];
  if (code <= 2) return ["Sky partly", "partly"];
  if (code === 3) return ["Sky cloudy", "cloudy"];
  if (code <= 48) return ["Sky fog", "fog"];
  if (code <= 57) return ["Sky drizzle", "drizzle"];
  if (code <= 67) return ["Sky rain", "rain"];
  if (code <= 77) return ["Sky snow", "snow"];
  if (code <= 82) return ["Sky showers", "showers"];
  if (code <= 86) return ["Sky snow", "snow"];
  return ["Sky thunder", "thunder"];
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

// знак — за округленим числом, щоб 0,3 не ставало «+0°»
const deg = (n) => {
  const r = Math.round(n);
  return `${r > 0 ? "+" : r < 0 ? "−" : ""}${Math.abs(r)}°`;
};

const Chip = ({ id, open, setOpen, icon, value, label, look = "", tint, children }) => {
  const isOpen = open === id;
  const touch = useRef(false);
  return (
    <div
      className={`sky_chip${isOpen ? " is-open" : ""}${look}`}
      style={tint && { "--tint": tint }}
      onPointerEnter={(e) => e.pointerType === "mouse" && setOpen((o) => (o === "c" ? o : id))}
      onPointerLeave={(e) => e.pointerType === "mouse" && !e.currentTarget.contains(document.activeElement) && setOpen((o) => (o === id ? null : o))}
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
  const root = useRef(null);

  const useMyPlace = () => {
    setBusy(true);
    askPlace().then((r) => {
      setBusy(false);
      if (r.error) {
        if (r.denied) { store(DENIED_KEY, "1"); setDenied(true); }
        return;
      }
      choose(r);
    });
  };
  const choose = (pl) => {
    store(PLACE_KEY, JSON.stringify(pl));
    setWeather(null); setAir(null); setFailed({ w: false, a: false });
    setPlace(pl);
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

  // дотик поза віджетом або Esc — закрити
  useEffect(() => {
    const out = (e) => root.current && !root.current.contains(e.target) && setOpen(null);
    const esc = (e) => e.key === "Escape" && setOpen(null);
    document.addEventListener("pointerdown", out);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", out); document.removeEventListener("keydown", esc); };
  }, []);

  const cur = weather?.current;
  const [skyKey, kind] = cur ? sky(cur.weather_code) : ["", "partly"];
  const isDay = !cur || !!cur.is_day;
  // небо за ярличком: ясне, похмуре або нічне
  const look = ` sky_chip--${!isDay ? "night" : ["clear", "partly"].includes(kind) ? "day" : "grey"}`;
  const aqi = air ? Math.round(air.european_aqi) : null;
  const level = aqi !== null ? levels.find((l) => aqi <= l.max) : null;
  const where = !place ? t("Kharkiv") : place.name || t("Your location");
  const placeBtn = <PlaceSearch lang={language} t={t} place={place} denied={denied} busy={busy} onPick={choose} onMine={useMyPlace} onHome={useHome} />;
  const wait = (bad) => <p className="sky_card__note">{t(bad ? "Sky error" : "Loading")}</p>;

  return (
    <aside className="sky" ref={root} aria-label={t("Sky widgets")}>
      <ClockCalendar language={language} isOpen={open === "c"} onToggle={() => setOpen((o) => (o === "c" ? null : "c"))} onClose={() => setOpen(null)} />
      <Chip id="w" open={open} setOpen={setOpen} look={look} icon={<WeatherIcon kind={kind} day={isDay} />} value={cur ? deg(cur.temperature_2m) : "…"} label={t("Weather now")}>
        <h3 className="sky_card__title">{t("Weather now")}: {where}</h3>
        {!cur ? wait(failed.w) : (
          <>
            <div className="sky_card__main">
              <WeatherIcon kind={kind} day={isDay} className="sky_card__big" />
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
          </>
        )}
        {placeBtn}
      </Chip>
      <Chip
        id="a" open={open} setOpen={setOpen} label={t("Air quality now")}
        look=" sky_chip--air" tint={level?.color} icon={<AirGauge aqi={aqi} />}
        value={<><small>AQI</small> {aqi ?? "…"}</>}
      >
        <h3 className="sky_card__title">{t("Air quality now")}: {where}</h3>
        {!air ? wait(failed.a) : (
          <>
            <div className="sky_card__main">
              <span className="sky_card__gauge"><AirGauge aqi={aqi} /></span>
              <div>
                <strong className="sky_card__temp">{aqi}</strong>
                <p className="sky_card__level">{t(level.key)}</p>
                <p>{t("European AQI")}</p>
              </div>
            </div>
            <ul className="sky_card__list sky_bars">
              {POLLUTANTS.filter(([, k]) => air[k] != null).map(([name, k, lim]) => {
                const [g, fill] = grade(air[k], lim);
                return (
                  <li key={k}>
                    <span>{name}</span>
                    <i><b style={{ width: `${fill}%`, background: levels[g].color }} /></i>
                    <span>{Math.round(air[k])} µg/m³</span>
                  </li>
                );
              })}
            </ul>
            <p className="sky_card__source">{t("Air quality source")}</p>
          </>
        )}
        {placeBtn}
      </Chip>
    </aside>
  );
};

export default SkyWidgets;
