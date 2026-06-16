"use client";

import { useEffect, useState, useCallback } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Search, MapPin, X } from "lucide-react";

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

function MapClickHandler({ onLocationSelect }: { onLocationSelect: (latlng: L.LatLng) => void }) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng);
    },
  });
  return null;
}

function MapFlyTo({ targetCoords }: { targetCoords: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (targetCoords) {
      map.flyTo(targetCoords, 16);
    }
  }, [targetCoords, map]);
  return null;
}

interface PlantMapPickerProps {
  onLocationSelect: (lat: number, lng: number) => void;
  selectedLat: number | null;
  selectedLng: number | null;
}

interface SearchResult {
  place_id: number;
  licence: string;
  osm_type: string;
  osm_id: number;
  boundingbox: string[];
  lat: string;
  lon: string;
  display_name: string;
  class: string;
  type: string;
  importance: number;
}

export default function PlantMapPicker({
  onLocationSelect,
  selectedLat,
  selectedLng,
}: PlantMapPickerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [flyTarget, setFlyTarget] = useState<[number, number] | null>(null);
  const [showResults, setShowResults] = useState(false);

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
    setSearchResults([]);
    setShowResults(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&countrycodes=vn&limit=10`
      );
      const data: SearchResult[] = await res.json();
      
      if (data && data.length > 0) {
        // Nominatim API trả về kết quả đã được sắp xếp theo mức độ trùng khớp (importance/relevance) giảm dần
        setSearchResults(data);
      } else {
        setSearchResults([]);
      }
    } catch (err) {
      console.error("Lỗi tìm kiếm vị trí vườn ươm:", err);
    } finally {
      setSearching(false);
    }
  }, [searchQuery]);

  const handleSelectResult = (result: SearchResult) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);
    onLocationSelect(lat, lng);
    setFlyTarget([lat, lng]);
    setSearchQuery(result.display_name);
    setShowResults(false);
  };

  return (
    <div className="space-y-2 relative">
      {/* Search Input */}
      <div className="relative flex w-full items-stretch shadow-sm rounded-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden bg-white dark:bg-neutral-950">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <MapPin className="h-3.5 w-3.5 text-neutral-400" />
        </div>
        <input
          type="text"
          className="w-full pl-8 pr-20 py-1.5 text-xs outline-none bg-transparent text-neutral-800 dark:text-neutral-200 placeholder-neutral-400"
          placeholder="Tìm vị trí vườn ươm..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleSearch())}
        />
        {searchQuery && (
          <button
            type="button"
            className="absolute right-20 top-2 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
            onClick={() => {
              setSearchQuery("");
              setSearchResults([]);
              setShowResults(false);
            }}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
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

      {/* Search Results Dropdown List */}
      {showResults && (searchResults.length > 0 || searching) && (
        <div className="absolute left-0 right-0 top-[38px] z-50 max-h-[180px] overflow-y-auto rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-lg p-1 space-y-1">
          {searching ? (
            <div className="text-center py-4 text-xs text-neutral-500">Đang tìm địa điểm phù hợp...</div>
          ) : (
            searchResults.map((result) => (
              <button
                key={result.place_id}
                type="button"
                className="w-full text-left px-3 py-2 text-xs rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors flex items-start gap-2 text-neutral-700 dark:text-neutral-300"
                onClick={() => handleSelectResult(result)}
              >
                <MapPin className="w-3.5 h-3.5 text-green-600 mt-0.5 shrink-0" />
                <span className="truncate">{result.display_name}</span>
              </button>
            ))
          )}
        </div>
      )}

      {showResults && !searching && searchResults.length === 0 && searchQuery.trim() !== "" && (
        <div className="absolute left-0 right-0 top-[38px] z-50 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-lg p-4 text-center text-xs text-neutral-500">
          Không tìm thấy địa điểm nào khớp. Hãy thử nhập địa chỉ chi tiết hơn!
        </div>
      )}

      {/* Map Container */}
      <div className="h-[200px] w-full rounded-xl overflow-hidden border border-neutral-200/60 dark:border-neutral-800/60 p-0.5 bg-white dark:bg-neutral-900 shadow-xs relative z-0">
        <MapContainer
          center={selectedLat && selectedLng ? [selectedLat, selectedLng] : HCMC_CENTER}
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
