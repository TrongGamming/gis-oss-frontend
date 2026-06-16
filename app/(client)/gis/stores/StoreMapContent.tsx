"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine";
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";
import { Menu, X, MapPin, Search, Navigation } from "lucide-react";

// Fix default marker icons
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

interface StoreLocation {
  id: number;
  name: string;
  address: string;
  lat: number;
  lng: number;
  radius: number;
}

const HCMC_CENTER: [number, number] = [10.762622, 106.660172];

// ── Map events: click → user location ──
function MapClickHandler({ onLocation }: { onLocation: (latlng: L.LatLng) => void }) {
  useMapEvents({ click(e) { onLocation(e.latlng); } });
  return null;
}

// ── Fly-to handler ──
function MapFlyTo() {
  const map = useMap();
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.lat && detail?.lng) map.flyTo([detail.lat, detail.lng], 16);
    };
    window.addEventListener("flyTo", handler);
    return () => window.removeEventListener("flyTo", handler);
  }, [map]);
  return null;
}

// ── Routing control ──
function RoutingControl({ userLoc, dest }: { userLoc: L.LatLng | null; dest: L.LatLng | null }) {
  const map = useMap();
  useMemo(() => {
    if (!userLoc || !dest) return;
    const routing = (L as any).Routing.control({
      waypoints: [L.latLng(userLoc.lat, userLoc.lng), L.latLng(dest.lat, dest.lng)],
      lineOptions: { styles: [{ color: "#16a34a", weight: 6, opacity: 0.8 }] },
      createMarker: () => null,
      fitSelectedRoutes: true,
      show: false,
    }).addTo(map);
    return () => { map.removeControl(routing); };
  }, [userLoc, dest, map]);
  return null;
}

// ── Main component ──
export default function StoreMapContent({ stores }: { stores: StoreLocation[] }) {
  const [userLocation, setUserLocation] = useState<L.LatLng | null>(null);
  const [radius, setRadius] = useState(5);
  const [destLocation, setDestLocation] = useState<L.LatLng | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true); // Desktop: open by default
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Auto-close sidebar on mobile when location selected
  useEffect(() => {
    if (isMobile && userLocation) setSidebarOpen(false);
  }, [userLocation, isMobile]);

  const radiusMeters = radius * 1000;

  const filteredBranches = useMemo(() => {
    if (!userLocation) return stores.map((b) => ({ ...b, distance: Infinity }));
    return stores
      .map((b) => {
        const dist = userLocation.distanceTo(L.latLng(b.lat, b.lng));
        return { ...b, distance: dist };
      })
      .filter((b) => b.distance <= radiusMeters)
      .sort((a, b) => a.distance - b.distance);
  }, [stores, userLocation, radiusMeters]);

  const handleMapClick = useCallback((latlng: L.LatLng) => {
    setUserLocation(latlng);
    setDestLocation(null);
  }, []);

  const handleSearch = useCallback(async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    setSearchResults([]);
    setShowResults(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&countrycodes=vn&limit=10`
      );
      const data = await res.json();
      if (data && data.length > 0) {
        setSearchResults(data);
      } else {
        setSearchResults([]);
      }
    } catch (err) {
      console.error("Lỗi tìm kiếm chi nhánh:", err);
    } finally {
      setSearching(false);
    }
  }, [searchQuery]);

  const handleSelectResult = (result: any) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);
    const latlng = L.latLng(lat, lng);
    setUserLocation(latlng);
    setDestLocation(null);
    setSearchQuery(result.display_name);
    setShowResults(false);
    // Tự động bay bản đồ đến điểm xuất phát mới
    window.dispatchEvent(new CustomEvent("flyTo", { detail: { lat, lng } }));
  };

  const flyTo = useCallback((lat: number, lng: number) => {
    window.dispatchEvent(new CustomEvent("flyTo", { detail: { lat, lng } }));
  }, []);

  return (
    <div className="w-full px-2 sm:px-4 mt-3 font-sans">
      <div className="flex flex-col md:flex-row -mx-2 md:-mx-4">
        {/* ── Mobile toggle button ── */}
        <div className="md:hidden px-2 mb-2">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-white border border-neutral-200 rounded-xl shadow-sm text-sm font-medium text-neutral-700 hover:bg-green-50 hover:border-green-300 transition-all duration-200 active:scale-[0.98]"
          >
            {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            {sidebarOpen ? "Ẩn danh sách" : "Danh sách chi nhánh"} ({filteredBranches.length})
          </button>
        </div>

        {/* ── LEFT SIDEBAR ── */}
        <div
          className={`w-full md:w-1/3 px-2 md:px-4 mb-4 md:mb-0 transition-all duration-300 ease-out overflow-hidden ${
            sidebarOpen || !isMobile ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0 md:max-h-[2000px] md:opacity-100"
          }`}
        >
          <div className="block rounded-2xl bg-white shadow-sm border border-neutral-200 h-full flex flex-col overflow-hidden">
            {/* Address search */}
            <div className="p-4 border-b border-neutral-200 bg-neutral-50 relative">
              <h6 className="mb-3 text-sm font-bold text-neutral-800 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-green-600" /> Vị trí của bạn:
              </h6>
              <div className="relative flex w-full items-stretch mb-2 shadow-sm rounded-xl overflow-hidden bg-white">
                <input
                  type="text"
                  className="relative m-0 block w-full min-w-0 flex-auto border border-r-0 border-neutral-300 px-3 py-2.5 text-sm text-neutral-700 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-500/20"
                  placeholder="Nhập địa chỉ của bạn..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="absolute right-16 top-3 text-neutral-400 hover:text-neutral-600"
                    onClick={() => {
                      setSearchQuery("");
                      setSearchResults([]);
                      setShowResults(false);
                    }}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  className="z-[2] inline-flex items-center gap-1 bg-green-600 px-4 py-2.5 text-xs font-bold uppercase text-white transition hover:bg-green-700 focus:outline-none active:bg-green-800 shrink-0 cursor-pointer"
                  onClick={handleSearch}
                >
                  <Search className="w-3.5 h-3.5" />
                  Tìm
                </button>
              </div>

              {/* Search Results Dropdown List */}
              {showResults && (searchResults.length > 0 || searching) && (
                <div className="absolute left-4 right-4 top-[84px] z-50 max-h-[180px] overflow-y-auto rounded-xl border border-neutral-200 bg-white shadow-lg p-1 space-y-1">
                  {searching ? (
                    <div className="text-center py-4 text-xs text-neutral-500">Đang tìm kiếm...</div>
                  ) : (
                    searchResults.map((result) => (
                      <button
                        key={result.place_id}
                        type="button"
                        className="w-full text-left px-3 py-2 text-xs rounded-lg hover:bg-neutral-50 transition-colors flex items-start gap-2 text-neutral-700"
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
                <div className="absolute left-4 right-4 top-[84px] z-50 rounded-xl border border-neutral-200 bg-white shadow-lg p-4 text-center text-xs text-neutral-550">
                  Không tìm thấy địa chỉ nào khớp.
                </div>
              )}

              <p className="text-xs text-neutral-500 mb-0">
                Hoặc: <b>Click chuột vào bản đồ</b> để chọn điểm xuất phát.
              </p>
            </div>

            {/* Radius slider */}
            <div className="p-4 bg-white border-b border-neutral-200">
              <label className="block text-xs font-bold text-neutral-700 mb-2">
                Bán kính tìm kiếm: <span className="text-green-600 text-sm">{radius}</span> km
              </label>
              <input
                type="range"
                min={1}
                max={20}
                value={radius}
                className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-green-600"
                onChange={(e) => setRadius(Number(e.target.value))}
              />
              <div className="flex justify-between text-[10px] text-neutral-400 mt-1">
                <span>1 km</span><span>20 km</span>
              </div>
            </div>

            {/* Branch list header */}
            <div className="px-4 py-3 bg-green-600 text-white">
              <h5 className="mb-0 text-base font-bold flex items-center gap-2">
                🏪 Danh sách Chi nhánh
              </h5>
            </div>

            {/* Branch list */}
            <div className="p-0 flex-auto bg-white overflow-y-auto" style={{ maxHeight: isMobile ? "350px" : "80vh" }}>
              <div className="flex w-full flex-col divide-y divide-neutral-100">
                {!userLocation ? (
                  stores.map((b) => (
                    <button
                      key={b.id}
                      className="block w-full text-left px-4 py-3 cursor-pointer hover:bg-green-50 transition border-l-4 border-transparent hover:border-green-600 animate-fade-in-up"
                      onClick={() => flyTo(b.lat, b.lng)}
                    >
                      <div className="flex items-center mb-1">
                        <span className="text-green-600 mr-2 text-lg">🏪</span>
                        <h6 className="text-green-700 font-bold text-sm m-0">{b.name}</h6>
                      </div>
                      <p className="text-neutral-500 text-xs m-0 pl-7 leading-relaxed">{b.address}</p>
                    </button>
                  ))
                ) : filteredBranches.length === 0 ? (
                  <p className="p-4 text-xs text-neutral-500 text-center animate-fade-in">
                    Không có chi nhánh nào trong bán kính này.
                  </p>
                ) : (
                  filteredBranches.map((b) => (
                    <button
                      key={b.id}
                      className="block w-full text-left px-4 py-3 cursor-pointer hover:bg-green-50 transition border-l-4 border-transparent hover:border-green-600 animate-fade-in-up"
                      onClick={() => flyTo(b.lat, b.lng)}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h6 className="text-green-700 font-bold text-sm m-0">{b.name}</h6>
                          <p className="text-neutral-500 text-[11px] m-0 leading-relaxed">{b.address}</p>
                        </div>
                        <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold shrink-0 ml-2">
                          {b.distance < Infinity ? `${(b.distance / 1000).toFixed(1)} km` : ""}
                        </span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── MAP AREA ── */}
        <div className="w-full md:w-2/3 px-2 md:px-4">
          <div className="block rounded-2xl bg-white shadow-sm border border-neutral-200 h-full flex flex-col overflow-hidden p-1">
            <div className="p-0 relative flex-auto rounded-xl overflow-hidden z-0">
              <MapContainer
                center={HCMC_CENTER}
                zoom={13}
                style={{ height: isMobile ? "450px" : "80vh", width: "100%" }}
                scrollWheelZoom={true}
              >
                <TileLayer
                  attribution='&copy; <a href="https://carto.com/">Carto</a>'
                  url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                  maxZoom={19}
                />

                <MapClickHandler onLocation={handleMapClick} />
                <MapFlyTo />

                {userLocation && (
                  <>
                    <Marker position={userLocation} icon={redIcon}>
                      <Popup>
                        <div className="p-2 font-bold text-sm text-red-600">Điểm xuất phát của bạn</div>
                      </Popup>
                    </Marker>
                    <Circle
                      center={userLocation}
                      radius={radiusMeters}
                      pathOptions={{ color: "#16a34a", fillColor: "#16a34a", fillOpacity: 0.1, weight: 1 }}
                    />
                  </>
                )}

                {stores.map((store) => {
                  const isFiltered = userLocation
                    ? filteredBranches.some((b) => b.id === store.id)
                    : true;
                  if (!isFiltered) return null;
                  return (
                    <Marker key={store.id} position={[store.lat, store.lng]}>
                      <Popup>
                        <div className="p-4 w-[220px]">
                          <h4 className="font-bold text-neutral-800 text-sm mb-1 m-0">{store.name}</h4>
                          <p className="text-[13px] text-neutral-600 mb-3 m-0 leading-relaxed">{store.address}</p>
                          <button
                            className="w-full flex items-center justify-center gap-1.5 bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-3 rounded-lg text-xs transition active:scale-[0.97]"
                            onClick={() => {
                              if (!userLocation) {
                                alert("Vui lòng click vào bản đồ hoặc nhập địa chỉ để chọn điểm xuất phát trước!");
                                return;
                              }
                              setDestLocation(L.latLng(store.lat, store.lng));
                            }}
                          >
                            <Navigation className="w-3 h-3" />
                            Chỉ đường tới đây
                          </button>
                        </div>
                      </Popup>
                    </Marker>
                  );
                })}

                {userLocation && destLocation && (
                  <RoutingControl userLoc={userLocation} dest={destLocation} />
                )}
              </MapContainer>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .leaflet-routing-container {
          display: none !important;
        }
        .leaflet-popup-content-wrapper {
          border-radius: 0.75rem;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
          padding: 0;
        }
        .leaflet-popup-content {
          margin: 0;
        }
        .leaflet-routing-container {
          display: none !important;
        }
      `}</style>
    </div>
  );
}
