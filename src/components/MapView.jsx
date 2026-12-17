import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Vite / Webpack ortamında varsayılan marker ikonlarının kırılmasını önler
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// Marker listesi değiştiğinde harita merkezini veya sınırlarını günceller
function MapUpdater({ points }) {
  const map = useMap();

  useEffect(() => {
    if (points.length === 1) {
      map.setView([points[0].lat, points[0].lng], 14);
    } else if (points.length > 1) {
      const bounds = L.latLngBounds(points.map((p) => [p.lat, p.lng]));
      map.fitBounds(bounds, { padding: [30, 30] });
    }
  }, [points, map]);

  return null;
}

export default function MapView({ markers = [], height = 320 }) {
  // Hem { lat, lng } hem de { location: { lat, lng } } formatını destekler
  const validPoints = markers
    .map((m) => ({
      id: m.id ?? m._id,
      name: m.name ?? "Attraction",
      lat: m.lat ?? m.location?.lat,
      lng: m.lng ?? m.location?.lng,
    }))
    .filter((m) => typeof m.lat === "number" && typeof m.lng === "number");

  const defaultCenter =
    validPoints.length > 0
      ? [validPoints[0].lat, validPoints[0].lng]
      : [41.0082, 28.9784]; // Varsayılan: İstanbul[cite: 2]

  return (
    <div className="slot" style={{ height, width: "100%", borderRadius: "10px", overflow: "hidden" }}>
      <MapContainer center={defaultCenter} zoom={12} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapUpdater points={validPoints} />

        {validPoints.map((point, index) => (
          <Marker key={point.id ?? index} position={[point.lat, point.lng]}>
            <Popup>{point.name}</Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}