import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, GeoJSON, Pane, CircleMarker, Popup, Tooltip, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import countries from "./countries.json";
import border from "./ukraine-border.json";
import { localize } from "../../helpers/localize";

const ROMAN = ["", "I", "II", "III"];
const WORK = {
  ua: { air: "викиди", waste: "відходи", ovd: "ОВД", ovd_air: "ОВД · викиди", audit: "екоаудит", monitoring: "моніторинг", group: (g) => `${ROMAN[g]} група` },
  ru: { air: "выбросы", waste: "отходы", ovd: "ОВОС", ovd_air: "ОВОС · выбросы", audit: "экоаудит", monitoring: "мониторинг", group: (g) => `${ROMAN[g]} группа` },
  en: { air: "emissions", waste: "waste", ovd: "EIA", ovd_air: "EIA · emissions", audit: "eco audit", monitoring: "monitoring", group: (g) => `group ${ROMAN[g]}` },
};
const workLine = (o, language) => {
  if (!o.work) return null;
  const w = WORK[language] || WORK.ua;
  return o.work === "air" && o.group ? `${w.group(o.group)} · ${w.air}` : w[o.work];
};

// На сайті (http/https) — стандартна OpenStreetMap, як на osm.org.
// Відкрито з файлу — OSM блокує такі запити, тому CyclOSM (OSM France):
// той самий OSM з українськими підписами, без ключа.
const isWeb = typeof window !== "undefined" && window.location.protocol.startsWith("http");
const TILES = {
  osm: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  cyclosm: "https://{s}.tile-cyclosm.openstreetmap.fr/cyclosm/{z}/{x}/{y}.png",
  hot: "https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png",
  carto: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png",
};
const CHAIN = [isWeb ? "osm" : "cyclosm", "carto", "hot"];
const ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

// Після плавної появи сторінки Leaflet треба «перемірити» розмір.
// Стежимо за розміром контейнера і за моментом, коли карта вперше з'являється на екрані,
// щоб плитки не лишалися сірими чи обрізаними при першому показі.
const FixSize = () => {
  const map = useMap();
  useEffect(() => {
    const el = map.getContainer();
    let raf = 0;
    const fix = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => map.invalidateSize({ pan: false }));
    };
    const ids = [100, 450, 900, 1600].map((ms) => setTimeout(fix, ms));
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(fix) : null;
    ro?.observe(el);
    const io = typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && fix())
      : null;
    io?.observe(el);
    window.addEventListener("load", fix);
    // лише власні переходи контейнера (не тайлів і маркерів, що «спливають» сюди сотнями)
    const own = (e) => e.target === el && fix();
    el.addEventListener("transitionend", own);
    el.addEventListener("animationend", own);
    return () => {
      ids.forEach(clearTimeout);
      cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
      window.removeEventListener("load", fix);
      el.removeEventListener("transitionend", own);
      el.removeEventListener("animationend", own);
    };
  }, [map]);
  return null;
};

const useDark = () => {
  const [dark, setDark] = useState(() => document.body.classList.contains("dark"));
  useEffect(() => {
    const obs = new MutationObserver(() => setDark(document.body.classList.contains("dark")));
    obs.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);
  return dark;
};

// Підписи міст: найбільші — першими; сусідні ховаємо, доки не наблизити карту
const cityLabels = (objects, language, zoom) => {
  const groups = new Map();
  objects.forEach((o) => {
    const name = localize(o.city, language);
    const g = groups.get(name) || { name, coords: o.coords, n: 0 };
    g.n += 1;
    groups.set(name, g);
  });
  const minDist = 0.75 * Math.pow(2, 6 - zoom);
  const placed = [];
  [...groups.values()]
    .sort((a, b) => b.n - a.n)
    .forEach((g) => {
      const close = placed.some(
        (p) => Math.hypot(p.coords[0] - g.coords[0], (p.coords[1] - g.coords[1]) * 0.65) < minDist
      );
      if (!close) placed.push(g);
    });
  return placed;
};

// Колесо й перетягування карти вмикаються лише після кліку по ній (на телефоні — двома пальцями),
// щоб карта не «ловила» прокрутку сторінки й не заважала доскролити донизу
const Gesture = () => {
  const map = useMap();
  useEffect(() => {
    const el = map.getContainer();
    const touch = window.matchMedia("(hover: none)").matches;
    map.scrollWheelZoom.disable();
    if (touch) map.dragging.disable();
    const on = () => { map.scrollWheelZoom.enable(); };
    const off = () => { map.scrollWheelZoom.disable(); };
    el.addEventListener("click", on);
    el.addEventListener("mouseleave", off);
    // двома пальцями — можна і рухати, і масштабувати
    const ts = (e) => { if (touch) { if (e.touches.length > 1) map.dragging.enable(); else map.dragging.disable(); } };
    el.addEventListener("touchstart", ts, { passive: true });
    return () => { el.removeEventListener("click", on); el.removeEventListener("mouseleave", off); el.removeEventListener("touchstart", ts); };
  }, [map]);
  return null;
};

const ZoomWatch = ({ onZoom }) => {
  useMapEvents({ zoomend: (e) => onZoom(e.target.getZoom()) });
  return null;
};

const ProjectsMap = ({ objects, language, hint = "" }) => {
  const dark = useDark();
  // запасний сервер тайлів — лише якщо основний зовсім не відповідає
  // (раніше будь-які обірвані при зумі/зміні розміру тайли вмикали запасний — сіріший і повільніший)
  const [failed, setFailed] = useState(0);
  const [level, setLevel] = useState(0);
  const loaded = useRef(0);
  // якщо за 7 секунд жодна плитка не завантажилась — переходимо на наступний сервер
  useEffect(() => {
    if (level >= CHAIN.length - 1) return undefined;
    const id = setTimeout(() => { if (loaded.current === 0) setLevel((l) => l + 1); }, 7000);
    return () => clearTimeout(id);
  }, [level]);
  const [zoom, setZoom] = useState(6);
  const url = TILES[CHAIN[Math.min(CHAIN.length - 1, level)]];

  return (
    <MapContainer bounds={[[44.0, 22.0], [52.6, 40.5]]} zoomSnap={0.25} minZoom={5} scrollWheelZoom={false} className={`projects_map${dark ? " projects_map--dark" : ""}`}>
      <FixSize />
      <Gesture />
      <div className="map_hint">🖱 {hint}</div>
      <ZoomWatch onZoom={setZoom} />
      {/* запасна векторна підложка: контури країн видно, навіть якщо плитки карти не завантажились */}
      <Pane name="basefill" style={{ zIndex: 150 }}>
      <GeoJSON
        data={{ ...countries, features: countries.features.filter((f) => f.id !== "UKR") }}
        pane="basefill"
        interactive={false}
        style={(f) => f.id === "UKR"
          ? { color: "#6f9a58", weight: 1.6, fillColor: "#eef4dd", fillOpacity: 1 }
          : { color: "#b7c4a8", weight: 1, fillColor: "#e2e8d8", fillOpacity: 1 }}
      />
        <GeoJSON data={border} pane="basefill" interactive={false} style={{ stroke: false, fillColor: "#eef4dd", fillOpacity: 1 }} />
      </Pane>
      {/* кордон України в міжнародно визнаних межах (Крим і Донбас у складі): тонка зелено-жовта лінія + легке підсвічування */}
      <Pane name="uaborder" style={{ zIndex: 250 }}>
        <GeoJSON data={border} pane="uaborder" interactive={false}
          style={{ color: "#f2c230", weight: 5, opacity: 0.45, fillColor: "#f0e27a", fillOpacity: 0.1, lineJoin: "round" }} />
        <GeoJSON data={border} pane="uaborder" interactive={false}
          style={{ color: "#3f8f3a", weight: 1.6, opacity: 0.95, fill: false, lineJoin: "round" }} />
      </Pane>
      <TileLayer
        key={url}
        attribution={ATTR}
        url={url}
        subdomains="abc"
        maxZoom={18}
        keepBuffer={4}
        referrerPolicy={isWeb ? undefined : "no-referrer"}
        eventHandlers={{
          tileload: () => { loaded.current += 1; },
          tileerror: () => { if (loaded.current === 0) { if (failed >= 8) { setFailed(0); setLevel((l) => Math.min(CHAIN.length - 1, l + 1)); } else setFailed((n) => n + 1); } },
        }}
      />
      {objects.map((o) => {
        const r = 7, w = 2;
        return (
        <CircleMarker
          key={o.id}
          center={o.coords}
          radius={r}
          pathOptions={{ color: "#ffffff", weight: w, fillColor: "#3fa34d", fillOpacity: 0.95 }}
          eventHandlers={{
            mouseover: (e) => e.target.setStyle({ radius: r + 2, weight: w + 1 }),
            mouseout: (e) => e.target.setStyle({ radius: r, weight: w }),
          }}
        >
          <Tooltip direction="top" offset={[0, -8]} opacity={1} className="map_tip">
            <span className="map_tip__type">{localize(o.typeLabel, language)}</span>
            {o.work && <span className="map_tip__group">{workLine(o, language)}</span>}
          </Tooltip>
          <Popup>
            <strong>{localize(o.typeLabel, language)}</strong>
            <br />
            {localize(o.city, language)} · {o.year}
          </Popup>
        </CircleMarker>
        );
      })}
    </MapContainer>
  );
};

export default ProjectsMap;
