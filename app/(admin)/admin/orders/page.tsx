'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { fetchApi } from '@/shared/lib/api';

interface Order {
  id: number;
  full_name: string;
  phone: string;
  total_price: string;
  status: string;
  status_display: string;
  item_count: number;
  created_at: string;
}

const statusStyles: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-700',
  CONFIRMED: 'bg-blue-100 text-blue-700',
  SHIPPING: 'bg-indigo-100 text-indigo-700',
  COMPLETED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchApi<{ status: string; data: Order[] }>('/admin/orders/')
      .then((res) => setOrders(res.data))
      .catch((e) => setError(e.message || 'Không thể tải danh sách đơn hàng'))
      .finally(() => setLoading(false));
  }, []);

  const VND = (n: string) => Number(n).toLocaleString('vi-VN') + ' đ';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-neutral-200 border-t-green-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 p-6 rounded-lg text-red-700">
        <h3 className="font-bold mb-2">Lỗi</h3>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Quản lý đơn hàng</h1>

      {orders.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border p-12 text-center text-neutral-400">
          Chưa có đơn hàng nào
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-neutral-50 text-neutral-500 border-b">
                <tr>
                  <th className="text-left p-3 font-medium">Mã ĐH</th>
                  <th className="text-left p-3 font-medium">Khách hàng</th>
                  <th className="text-left p-3 font-medium">SĐT</th>
                  <th className="text-center p-3 font-medium">SL</th>
                  <th className="text-right p-3 font-medium">Tổng tiền</th>
                  <th className="text-center p-3 font-medium">Trạng thái</th>
                  <th className="text-left p-3 font-medium">Ngày đặt</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-t hover:bg-neutral-50 transition-colors">
                    <td className="p-3">
                      <Link href={`/admin/orders/${o.id}`} className="text-green-600 font-medium hover:underline">
                        #{o.id}
                      </Link>
                    </td>
                    <td className="p-3">{o.full_name}</td>
                    <td className="p-3 text-neutral-500">{o.phone}</td>
                    <td className="p-3 text-center">{o.item_count}</td>
                    <td className="p-3 text-right font-medium text-green-700">{VND(o.total_price)}</td>
                    <td className="p-3 text-center">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium ${statusStyles[o.status] || 'bg-neutral-100 text-neutral-600'}`}>
                        {o.status_display}
                      </span>
                    </td>
                    <td className="p-3 text-neutral-500">
                      {new Date(o.created_at).toLocaleDateString('vi-VN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
