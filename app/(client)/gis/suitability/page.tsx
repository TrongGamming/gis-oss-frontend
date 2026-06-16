'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import dynamic from 'next/dynamic';
import { fetchApi } from '@/shared/lib/api';
import { Breadcrumb } from '@/shared/components/atoms/breadcrumb';

// ── Dynamically loaded map picker ──
const MapPicker = dynamic(() => import('./MapPicker'), {
  ssr: false,
  loading: () => (
    <div className="h-[350px] md:h-[450px] lg:h-[500px] w-full rounded-xl bg-muted/20 flex items-center justify-center border border-dashed border-gray-300">
      <p className="text-muted-foreground text-sm">Đang tải bản đồ...</p>
    </div>
  ),
});

// ── Types ──
interface Plant {
  id: number;
  name: string;
  min_temp: number;
  max_temp: number;
  min_humidity: number;
  max_humidity: number;
  min_ph: number;
  max_ph: number;
}

interface SuitabilityResult {
  status: string;
  suitable?: boolean;
  message?: string;
  data?: {
    temp: string;
    ph: string;
    humidity: string;
    soil_type: string;
    elevation: string;
  };
}

// ── Main page ──
export default function SuitabilityPage() {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [selectedPlantId, setSelectedPlantId] = useState<number | ''>('');
  const [currentLat, setCurrentLat] = useState<number | null>(null);
  const [currentLng, setCurrentLng] = useState<number | null>(null);
  const [result, setResult] = useState<SuitabilityResult | null>(null);
  const [checking, setChecking] = useState(false);
  const mapKeyRef = useRef(0); // Force map re-render when needed

  // Load plants on mount
  useEffect(() => {
    const loadPlants = async () => {
      try {
        const res = await fetchApi<{ results: Plant[] }>(
          '/products/?page_size=100'
        );
        console.log(res)
        setPlants(res.results || []);
      } catch (err) {
        console.error('Failed to load plants:', err);
      }
    };
    loadPlants();
  }, []);

  // Run suitability check
  const checkSuitability = useCallback(
    async (lat: number, lng: number, plantId?: number) => {
      const pid = plantId ?? selectedPlantId;
      if (!pid) {
        alert(
          'Vui lòng chọn loại cây trồng trước khi chọn vị trí trên bản đồ!'
        );
        return;
      }

      setChecking(true);

      try {
        const params = new URLSearchParams({
          lat: lat.toFixed(6),
          lng: lng.toFixed(6),
          plant_id: String(pid),
        });
        const data = await fetchApi<SuitabilityResult>(
          `/gis/check-suitability/?${params.toString()}`
        );
        setResult(data);
      } catch (err) {
        setResult({
          status: 'error',
          message: 'Lỗi kết nối đến server phân tích GIS.',
        });
      } finally {
        setChecking(false);
      }
    },
    [selectedPlantId]
  );

  // Handler: map click
  const handleMapClick = useCallback(
    (lat: number, lng: number) => {
      setCurrentLat(lat);
      setCurrentLng(lng);
      if (selectedPlantId) {
        checkSuitability(lat, lng, selectedPlantId);
      }
    },
    [selectedPlantId, checkSuitability]
  );

  // Handler: plant dropdown change
  const handlePlantChange = useCallback(
    (plantId: number) => {
      setSelectedPlantId(plantId);
      if (currentLat !== null && currentLng !== null) {
        checkSuitability(currentLat, currentLng, plantId);
      }
    },
    [currentLat, currentLng, checkSuitability]
  );

  return (
    <main className="container mx-auto px-4 py-8 space-y-6">
      <Breadcrumb items={[{ label: 'Phân tích GIS' }]} />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-sans animate-fade-in-up">
        {/* ── LEFT: Map ── */}
        <div className="lg:col-span-7">
          <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-gray-100">
            <h5 className="mb-3 sm:mb-4 text-green-700 font-bold text-base sm:text-lg flex items-center gap-2">
              <span>📍</span> 1. Chọn vị trí trên bản đồ
            </h5>

            <MapPicker
              key={mapKeyRef.current}
              lat={currentLat}
              lng={currentLng}
              onLocationSelect={handleMapClick}
            />

            <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
              <span className="px-3 py-2 bg-gray-100 rounded-lg text-sm font-medium text-gray-600 whitespace-nowrap text-center sm:text-left">
                Tọa độ:
              </span>
              <input
                type="text"
                readOnly
                placeholder="Chưa chọn vị trí..."
                value={
                  currentLat !== null && currentLng !== null
                    ? `${currentLat.toFixed(6)}, ${currentLng.toFixed(6)}`
                    : ''
                }
                className="w-full sm:flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:outline-none text-gray-700 text-center sm:text-left"
              />
            </div>
          </div>
        </div>

        {/* ── RIGHT: Analysis ── */}
        <div className="lg:col-span-5">
          <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm h-full flex flex-col border border-gray-100">
            <h5 className="mb-3 sm:mb-4 text-green-700 font-bold text-base sm:text-lg flex items-center gap-2">
              <span>🌳</span> 2. Phân tích nông nghiệp
            </h5>

            {/* Plant dropdown */}
            <div className="mb-4 sm:mb-5">
              <label className="font-semibold text-gray-700 mb-2 block text-sm">
                Chọn giống cây trồng:
              </label>
              <select
                value={selectedPlantId}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val) handlePlantChange(Number(val));
                }}
                className="w-full border border-gray-300 rounded-xl px-3 sm:px-4 py-2.5 text-sm sm:text-base text-gray-700 focus:ring-2 focus:ring-green-500 focus:border-green-500 focus:outline-none transition-all cursor-pointer shadow-sm"
              >
                <option value="" disabled>
                  -- Vui lòng chọn loại cây --
                </option>
                {plants.map((plant) => (
                  <option key={plant.id} value={plant.id}>
                    {plant.name} ({plant.min_temp}-{plant.max_temp}°C | Ẩm{' '}
                    {plant.min_humidity}-{plant.max_humidity}% | pH{' '}
                    {plant.min_ph}-{plant.max_ph})
                  </option>
                ))}
              </select>
            </div>

            {/* Result area */}
            <ResultPanel checking={checking} result={result} />
          </div>
        </div>
      </div>
    </main>
  );
}

// ── Result panel sub-component ──
function ResultPanel({
  checking,
  result,
}: {
  checking: boolean;
  result: SuitabilityResult | null;
}) {
  // Loading state
  if (checking) {
    return (
      <div className="flex-1 p-4 sm:p-6 rounded-xl bg-gray-50 flex flex-col justify-center items-center text-center border border-gray-200 transition-all duration-300 min-h-[250px]">
        <div className="animate-spin inline-block w-8 h-8 border-[3px] border-current border-t-transparent text-green-600 rounded-full mb-3 sm:mb-4" />
        <h6 className="text-green-700 font-bold text-base sm:text-lg mb-1 sm:mb-2">
          Đang phân tích dữ liệu GIS...
        </h6>
        <p className="text-gray-500 text-xs sm:text-sm">
          Hệ thống đang quét Nhiệt độ, Độ ẩm, pH và Kết cấu đất
        </p>
      </div>
    );
  }

  // Success result
  if (result && result.status === 'success') {
    const suitable = result.suitable ?? false;
    const data = result.data;
    const bgClass = suitable
      ? 'bg-green-50 border-green-200'
      : 'bg-red-50 border-red-200';
    const textClass = suitable ? 'text-green-700' : 'text-red-700';
    const icon = suitable ? '✅' : '❌';

    return (
      <div
        className={`flex-1 p-4 sm:p-6 border rounded-xl ${bgClass} text-center transition-all duration-300 shadow-sm min-h-[250px] w-full overflow-hidden`}
      >
        <span className="text-4xl sm:text-5xl mb-2 sm:mb-3 block">{icon}</span>
        <h4
          className={`${textClass} font-black text-lg sm:text-xl tracking-wide mb-1`}
        >
          {suitable ? 'RẤT PHÙ HỢP' : 'KHÔNG PHÙ HỢP'}
        </h4>
        <p className="mb-3 sm:mb-4 text-gray-700 text-xs sm:text-sm px-2">
          {result.message}
        </p>

        <hr className="border-gray-200/60 my-3 sm:my-4" />

        {/* Data grid */}
        <div className="grid grid-cols-2 gap-y-4 sm:gap-y-5 gap-x-2 sm:gap-x-4 text-left mt-3 sm:mt-4 bg-white/60 p-3 sm:p-4 rounded-lg">
          <div className="pr-2">
            <p className="text-gray-500 text-[10px] sm:text-xs mb-1 uppercase tracking-wider font-semibold truncate">
              Nhiệt độ
            </p>
            <h6 className="font-bold text-gray-800 text-xs sm:text-sm flex items-center">
              <span className="mr-1">🌡️</span>
              <span className="truncate">{data?.temp ?? 'N/A'}</span>
            </h6>
          </div>
          <div className="pl-2 sm:pl-4 border-l border-gray-200/60">
            <p className="text-gray-500 text-[10px] sm:text-xs mb-1 uppercase tracking-wider font-semibold truncate">
              Độ ẩm
            </p>
            <h6 className="font-bold text-gray-800 text-xs sm:text-sm flex items-center">
              <span className="mr-1">💧</span>
              <span className="truncate">{data?.humidity ?? 'N/A'}</span>
            </h6>
          </div>
          <div className="pr-2">
            <p className="text-gray-500 text-[10px] sm:text-xs mb-1 uppercase tracking-wider font-semibold truncate">
              Độ pH
            </p>
            <h6 className="font-bold text-gray-800 text-xs sm:text-sm flex items-center">
              <span className="mr-1">🧪</span>
              <span className="truncate">{data?.ph ?? 'N/A'}</span>
            </h6>
          </div>
          <div className="pl-2 sm:pl-4 border-l border-gray-200/60">
            <p className="text-gray-500 text-[10px] sm:text-xs mb-1 uppercase tracking-wider font-semibold truncate">
              Kết cấu đất
            </p>
            <h6 className="font-bold text-gray-800 text-xs sm:text-sm flex items-center">
              <span className="mr-1">🪨</span>
              <span className="truncate">{data?.soil_type ?? 'N/A'}</span>
            </h6>
          </div>
        </div>

        {/* Elevation */}
        <div className="mt-3 sm:mt-4 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 bg-white rounded-md border border-gray-200 text-gray-600 text-[10px] sm:text-xs font-medium shadow-sm max-w-full overflow-hidden">
          <span className="text-green-600 shrink-0">📍</span>
          <span className="truncate">
            Độ cao địa hình: {data?.elevation ?? 'N/A'}
          </span>
        </div>
      </div>
    );
  }

  // Error result
  if (result && result.status === 'error') {
    return (
      <div className="flex-1 p-4 sm:p-6 border rounded-xl bg-orange-50 border-orange-200 text-center flex flex-col justify-center min-h-[250px]">
        <span className="text-2xl sm:text-3xl mb-2 block">⚠️</span>
        <p className="text-orange-700 text-xs sm:text-sm font-medium">
          {result.message}
        </p>
      </div>
    );
  }

  // Default / empty state
  return (
    <div className="flex-1 p-4 sm:p-6 rounded-xl bg-gray-50 flex flex-col justify-center items-center text-center border border-dashed border-gray-300 transition-all duration-300 min-h-[250px]">
      <div className="w-14 h-14 sm:w-16 sm:h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-3 sm:mb-4 text-gray-400">
        <span className="text-xl sm:text-2xl">🎯</span>
      </div>
      <p className="text-gray-500 text-xs sm:text-sm leading-relaxed">
        <strong className="text-gray-700">Bước 1:</strong> Chọn cây trồng từ
        danh sách trên.
        <br />
        <strong className="text-gray-700">Bước 2:</strong> Click vào bản đồ để
        hệ thống kiểm tra đất & khí hậu.
      </p>
    </div>
  );
}
