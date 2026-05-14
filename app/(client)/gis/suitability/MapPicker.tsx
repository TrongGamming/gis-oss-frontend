'use client';

import { MapContainer, TileLayer, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const HCMC_CENTER: [number, number] = [10.762622, 106.660172];

// ── Click handler ──
function MapClickHandler({
  onLocationSelect,
}: {
  onLocationSelect: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

// ── Exported component ──
export default function MapPicker({
  onLocationSelect,
}: {
  onLocationSelect: (lat: number, lng: number) => void;
}) {
  return (
    <MapContainer
      center={HCMC_CENTER}
      zoom={13}
      className="h-[350px] md:h-[450px] lg:h-[500px] w-full rounded-xl z-10 relative"
      scrollWheelZoom={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://carto.com/">Carto</a>'
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        maxZoom={19}
      />
      <MapClickHandler onLocationSelect={onLocationSelect} />
    </MapContainer>
  );
}
