import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { localize } from "../../helpers/localize";

const ProjectsMap = ({ projects, language }) => (
  <MapContainer center={[49.3, 33.5]} zoom={6} scrollWheelZoom={false} className="projects_map">
    <TileLayer
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    />
    {projects.map((p) => (
      <CircleMarker
        key={p.id}
        center={p.coords}
        radius={10}
        pathOptions={{ color: "#2e7d32", fillColor: "#43a050", fillOpacity: 0.8 }}
      >
        <Popup>
          <strong>{localize(p.title, language)}</strong>
          <br />
          {localize(p.location, language)}, {p.year}
        </Popup>
      </CircleMarker>
    ))}
  </MapContainer>
);

export default ProjectsMap;
