import { useEffect, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, Tooltip, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { localize } from "../../helpers/localize";

// Підложки Esri працюють без ключа і з файлу; OSM — запасний варіант
const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/";
const TILES = {
  light: ESRI + "World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
  dark: ESRI + "Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
  darkLabels: ESRI + "Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}",
  osm: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
};
const ATTR = "Tiles &copy; Esri &middot; &copy; OpenStreetMap contributors";

// Після плавної появи сторінки Leaflet треба «перемірити» розмір
const FixSize = () => {
  const map = useMap();
  useEffect(() => {
    const ids = [100, 450, 900].map((ms) => setTimeout(() => map.invalidateSize(), ms));
    return () => ids.forEach(clearTimeout);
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

const ZoomWatch = ({ onZoom }) => {
  useMapEvents({ zoomend: (e) => onZoom(e.target.getZoom()) });
  return null;
};

const ProjectsMap = ({ objects, featured = [], language }) => {
  const dark = useDark();
  const [failed, setFailed] = useState(0);
  const [zoom, setZoom] = useState(6);
  const url = failed > 6 ? TILES.osm : dark ? TILES.dark : TILES.light;

  return (
    <MapContainer center={[48.9, 31.2]} zoom={6} minZoom={5} scrollWheelZoom={false} className="projects_map">
      <FixSize />
      <ZoomWatch onZoom={setZoom} />
      <TileLayer
        key={url}
        attribution={ATTR}
        url={url}
        maxNativeZoom={16}
        eventHandlers={{ tileerror: () => setFailed((n) => n + 1) }}
      />
      {dark && failed <= 6 && (
        <TileLayer key="labels" url={TILES.darkLabels} maxNativeZoom={16} zIndex={5} />
      )}
      {cityLabels(objects, language, zoom).map((c) => (
        <CircleMarker key={"c" + c.name + zoom} center={c.coords} radius={0} opacity={0} fillOpacity={0} interactive={false}>
          <Tooltip permanent direction="right" offset={[8, 0]} className="map_city">{c.name}</Tooltip>
        </CircleMarker>
      ))}
      {objects.map((o) => (
        <CircleMarker
          key={o.id}
          center={o.coords}
          radius={7}
          pathOptions={{ color: "#ffffff", weight: 2, fillColor: "#3fa34d", fillOpacity: 0.95 }}
        >
          <Popup>
            <strong>{localize(o.typeLabel, language)}</strong>
            <br />
            {localize(o.city, language)} · {o.year}
          </Popup>
        </CircleMarker>
      ))}
      {featured.map((p) => (
        <CircleMarker
          key={"f" + p.id}
          center={p.coords}
          radius={12}
          pathOptions={{ color: "#f5cf3e", weight: 4, fillColor: "#2f6b2f", fillOpacity: 1 }}
        >
          <Popup>
            <strong>{localize(p.title, language)}</strong>
            <br />
            {localize(p.location, language)} · {p.year}
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
};

export default ProjectsMap;
