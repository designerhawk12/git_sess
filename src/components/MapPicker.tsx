import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Polyline, useMapEvents } from "react-leaflet";
import L from "leaflet";

// Fix default marker icon paths (Leaflet + bundlers)
const startIcon = new L.DivIcon({
  className: "",
  html: `<div style="background:hsl(142 71% 42%);width:18px;height:18px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.25)"></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});
const endIcon = new L.DivIcon({
  className: "",
  html: `<div style="background:hsl(215 90% 48%);width:18px;height:18px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.25)"></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

const stopIcon = new L.DivIcon({
  className: "",
  html: `<div style="background:hsl(35 91% 54%);width:16px;height:16px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.25)"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

export type LatLng = { lat: number; lng: number };

interface Props {
  start: LatLng | null;
  end: LatLng | null;
  stops: LatLng[];
  onChange: (next: { start: LatLng | null; end: LatLng | null; stops: LatLng[] }) => void;
}

// Bengaluru center
const BLR_CENTER: [number, number] = [12.9716, 77.5946];

function ClickHandler({ start, end, stops, onChange }: Props) {
  useMapEvents({
    click(e) {
      const point = { lat: e.latlng.lat, lng: e.latlng.lng };
      if (!start) {
        onChange({ start: point, end, stops });
      } else if (!end) {
        onChange({ start, end: point, stops });
      } else {
        // Append previous end to stops, make this point the new end
        onChange({ start, end: point, stops: [...stops, end] });
      }
    },
  });
  return null;
}

export function MapPicker({ start, end, stops, onChange }: Props) {
  useEffect(() => {
    // Ensure leaflet css loaded — already in index.html
  }, []);

  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-xl border border-border shadow-card sm:h-[520px]">
      <MapContainer
        center={BLR_CENTER}
        zoom={12}
        scrollWheelZoom
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickHandler start={start} end={end} stops={stops} onChange={onChange} />
        {start && <Marker position={[start.lat, start.lng]} icon={startIcon} />}
        {stops.map((stop, i) => (
          <Marker key={i} position={[stop.lat, stop.lng]} icon={stopIcon} />
        ))}
        {end && <Marker position={[end.lat, end.lng]} icon={endIcon} />}
        {start && end && (
          <Polyline
            positions={[
              [start.lat, start.lng],
              ...stops.map((s) => [s.lat, s.lng] as [number, number]),
              [end.lat, end.lng],
            ]}
            pathOptions={{ color: "hsl(215 90% 48%)", weight: 4, dashArray: "8 8" }}
          />
        )}
      </MapContainer>

      <div className="pointer-events-none absolute left-3 top-3 rounded-lg bg-background/90 px-3 py-2 text-xs font-medium shadow-soft backdrop-blur">
        {!start && "Tap on the map to set pickup"}
        {start && !end && "Tap to set destination"}
        {start && end && "Tap to add a stop"}
      </div>
    </div>
  );
}
