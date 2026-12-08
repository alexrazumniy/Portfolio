import { useContext, useEffect, useState } from "react";
import { ThemeContext } from "../context/ThemeProvider";

// Безкоштовний API без ключа: https://open-meteo.com/en/docs/air-quality-api
const LAT = 49.9935;
const LON = 36.2304;
const API_URL = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${LAT}&longitude=${LON}&current=european_aqi,pm10,pm2_5,nitrogen_dioxide,ozone&timezone=auto`;

const levels = [
  { max: 20, key: "AQI good", color: "#50f0e6" },
  { max: 40, key: "AQI fair", color: "#50ccaa" },
  { max: 60, key: "AQI moderate", color: "#f0e641" },
  { max: 80, key: "AQI poor", color: "#ff5050" },
  { max: 100, key: "AQI very poor", color: "#960032" },
  { max: Infinity, key: "AQI extremely poor", color: "#7d2181" },
];

const AirQuality = () => {
  const { t } = useContext(ThemeContext);
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(API_URL, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(res.statusText);
        return res.json();
      })
      .then((json) => setData(json.current))
      .catch((err) => {
        if (err.name !== "AbortError") setError(true);
      });
    return () => controller.abort();
  }, []);

  if (error) return <div className="air_quality">{t("Air quality error")}</div>;
  if (!data) return <div className="air_quality">{t("Loading")}</div>;

  const aqi = Math.round(data.european_aqi);
  const level = levels.find((l) => aqi <= l.max);

  return (
    <div className="air_quality">
      <h3 className="air_quality__title">
        {t("Air quality now")}: {t("Kharkiv")}
      </h3>
      <div className="air_quality__main flex">
        <span className="air_quality__index" style={{ background: level.color }}>
          {aqi}
        </span>
        <div>
          <strong>{t(level.key)}</strong>
          <p className="air_quality__hint">{t("European AQI")}</p>
        </div>
      </div>
      <ul className="air_quality__list">
        <li>PM2.5: {data.pm2_5} µg/m³</li>
        <li>PM10: {data.pm10} µg/m³</li>
        <li>NO₂: {data.nitrogen_dioxide} µg/m³</li>
        <li>O₃: {data.ozone} µg/m³</li>
      </ul>
      <p className="air_quality__source">{t("Air quality source")}</p>
    </div>
  );
};

export default AirQuality;
