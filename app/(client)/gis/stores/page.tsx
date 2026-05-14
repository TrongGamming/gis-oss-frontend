'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

import { fetchApi } from '@/shared/lib/api';
import { Breadcrumb } from '@/shared/components/atoms/breadcrumb';

// Load map component only on client — leaflet accesses window and breaks SSR
const StoreMapContent = dynamic(() => import('./StoreMapContent'), {
  ssr: false,
  loading: () => (
    <div
      className="rounded-xl overflow-hidden border border-border shadow-sm bg-muted/20 flex items-center justify-center"
      style={{ height: '600px' }}
    >
      <p className="text-muted-foreground">Đang tải bản đồ...</p>
    </div>
  ),
});

interface StoreLocation {
  id: number;
  name: string;
  address: string;
  lat: number;
  lng: number;
  radius: number;
}

interface StoreLocationsResponse {
  status: string;
  data: StoreLocation[];
}

export default function StoreLocationsPage() {
  const [stores, setStores] = useState<StoreLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadStores = async () => {
      try {
        const res = await fetchApi<StoreLocationsResponse>(
          '/gis/store-locations/'
        );
        if (res.status === 'success' && Array.isArray(res.data)) {
          setStores(res.data);
        } else {
          setError('Dữ liệu không hợp lệ từ máy chủ.');
        }
      } catch (err) {
        setError('Không thể tải dữ liệu chi nhánh. Vui lòng thử lại sau.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadStores();
  }, []);

  return (
    <main className="container mx-auto px-4 py-8 space-y-6">
      <Breadcrumb items={[{ label: "Bản đồ chi nhánh" }]} />

      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Bản đồ chi nhánh
        </h1>
        <p className="text-muted-foreground mt-2">
          Vị trí các chi nhánh trên bản đồ TP. Hồ Chí Minh.
        </p>
      </div>

      {error && (
        <div className="text-red-500 bg-red-50 p-4 rounded-lg">{error}</div>
      )}

      {loading && (
        <div className="text-muted-foreground p-4">Đang tải dữ liệu...</div>
      )}

      <StoreMapContent stores={stores} />

      {!loading && !error && (
        <p className="text-sm text-muted-foreground">
          Hiển thị {stores.length} chi nhánh trên bản đồ.
        </p>
      )}
    </main>
  );
}
