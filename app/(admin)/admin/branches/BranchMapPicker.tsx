"use client";

import { useEffect, useState, useCallback } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Search, MapPin } from "lucide-react";

// Fix Leaflet's default marker icon paths in Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const redIcon = L.icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const HCMC_CENTER: [number, number] = [10.762622, 106.660172];

// Component to handle map clicks
function MapClickHandler({ onLocationSelect }: { onLocationSelect: (latlng: L.LatLng) => void }) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng);
    },
  });
  return null;
}

// Component to handle flying to a search result location
function MapFlyTo({ targetCoords }: { targetCoords: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (targetCoords) {
      map.flyTo(targetCoords, 16);
    }
  }, [targetCoords, map]);
  return null;
}

interface BranchMapPickerProps {
  onLocationSelect: (lat: number, lng: number, address?: string) => void;
  selectedLat: number | null;
  selectedLng: number | null;
}

export default function BranchMapPicker({
  onLocationSelect,
  selectedLat,
  selectedLng,
}: BranchMapPickerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [flyTarget, setFlyTarget] = useState<[number, number] | null>(null);

  // Initial fly target matching the passed coordinate
  useEffect(() => {
    if (selectedLat !== null && selectedLng !== null) {
      setFlyTarget([selectedLat, selectedLng]);
    }
  }, [selectedLat, selectedLng]);

  const handleMapClick = useCallback((latlng: L.LatLng) => {
    onLocationSelect(latlng.lat, latlng.lng);
  }, [onLocationSelect]);

  const handleSearch = useCallback(async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery + ", Việt Nam")}`
      );
      const data = await res.json();
      if (data && data.length > 0) {
        const firstResult = data[0];
        const lat = parseFloat(firstResult.lat);
        const lng = parseFloat(firstResult.lon);
        
        onLocationSelect(lat, lng, firstResult.display_name);
        setFlyTarget([lat, lng]);
      } else {
        alert("Không tìm thấy địa chỉ! Vui lòng thử nhập chi tiết hơn.");
      }
    } catch (err) {
      console.error(err);
      alert("Lỗi kết nối khi tìm kiếm địa chỉ.");
    } finally {
      setSearching(false);
    }
  }, [searchQuery, onLocationSelect]);

  return (
    <div className="space-y-2">
      {/* Search Input */}
      <div className="relative flex w-full items-stretch shadow-xs rounded-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden bg-white dark:bg-neutral-950">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <MapPin className="h-3.5 w-3.5 text-neutral-400" />
        </div>
        <input
          type="text"
          className="w-full pl-8 pr-20 py-1.5 text-xs outline-none bg-transparent text-neutral-800 dark:text-neutral-200 placeholder-neutral-400"
          placeholder="Nhập địa chỉ cửa hàng..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleSearch())}
        />
        <button
          type="button"
          disabled={searching}
          className="absolute right-1 top-1 bottom-1 inline-flex items-center gap-1 bg-green-600 hover:bg-green-700 disabled:bg-green-600/50 text-white px-2.5 py-1 rounded-lg text-[10px] font-bold transition active:scale-[0.98] shrink-0 cursor-pointer"
          onClick={(e) => {
            e.preventDefault();
            handleSearch();
          }}
        >
          {searching ? "Đang tìm..." : (
            <>
              <Search className="w-3 h-3" />
              Tìm kiếm
            </>
          )}
        </button>
      </div>

      {/* Map Container */}
      <div className="h-[200px] w-full rounded-xl overflow-hidden border border-neutral-200/60 dark:border-neutral-800/60 p-0.5 bg-white dark:bg-neutral-900 shadow-xs relative z-0">
        <MapContainer
          center={HCMC_CENTER}
          zoom={13}
          style={{ height: "100%", width: "100%" }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://carto.com/">Carto</a>'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            maxZoom={19}
          />
          <MapClickHandler onLocationSelect={handleMapClick} />
          <MapFlyTo targetCoords={flyTarget} />

          {selectedLat !== null && selectedLng !== null && (
            <Marker position={[selectedLat, selectedLng]} icon={redIcon} />
          )}
        </MapContainer>
      </div>
    </div>
  );
}
