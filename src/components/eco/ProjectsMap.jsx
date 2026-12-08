import { useEffect, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { localize } from "../../helpers/localize";

// Підложки Esri працюють без ключа і з файлу; OSM — запасний варіант
const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/";
const TILES = {
  light: ESRI + "World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
  dark: ESRI + "Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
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

const ProjectsMap = ({ objects, featured = [], language }) => {
  const dark = useDark();
  const [failed, setFailed] = useState(0);
  const url = failed > 6 ? TILES.osm : dark ? TILES.dark : TILES.light;

  return (
    <MapContainer center={[48.9, 31.2]} zoom={6} minZoom={5} scrollWheelZoom={false} className="projects_map">
      <FixSize />
      <TileLayer
        key={url}
        attribution={ATTR}
        url={url}
        maxNativeZoom={16}
        eventHandlers={{ tileerror: () => setFailed((n) => n + 1) }}
      />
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
