'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { fetchApi } from '@/shared/lib/api';

interface OrderItem {
  id: number;
  plant_name: string;
  quantity: number;
  price: string;
  plant: number;
}

interface Order {
  id: number;
  full_name: string;
  phone: string;
  address: string;
  total_price: string;
  status: string;
  status_display: string;
  item_count: number;
  created_at: string;
  items: OrderItem[];
}

const STATUS_CHOICES = [
  { value: 'PENDING', label: 'Chờ xử lý' },
  { value: 'CONFIRMED', label: 'Đã xác nhận' },
  { value: 'SHIPPING', label: 'Đang giao hàng' },
  { value: 'COMPLETED', label: 'Hoàn thành' },
  { value: 'CANCELLED', label: 'Đã hủy' },
];

const statusStyles: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-700',
  CONFIRMED: 'bg-blue-100 text-blue-700',
  SHIPPING: 'bg-indigo-100 text-indigo-700',
  COMPLETED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [updating, setUpdating] = useState(false);
  const [updateMsg, setUpdateMsg] = useState('');

  useEffect(() => {
    fetchApi<{ status: string; data: Order }>(`/admin/orders/${id}/`)
      .then((res) => {
        setOrder(res.data);
        setNewStatus(res.data.status);
      })
      .catch((e) => setError(e.message || 'Không tìm thấy đơn hàng'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdateStatus = useCallback(async () => {
    if (!newStatus || newStatus === order?.status) return;
    setUpdating(true);
    setUpdateMsg('');
    try {
      await fetchApi(`/admin/orders/${id}/update-status/`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      setOrder((prev) =>
        prev
          ? {
              ...prev,
              status: newStatus,
              status_display: STATUS_CHOICES.find((s) => s.value === newStatus)?.label || newStatus,
            }
          : prev
      );
      setUpdateMsg('✅ Cập nhật thành công!');
    } catch (e: any) {
      setUpdateMsg('❌ ' + (e.message || 'Lỗi cập nhật'));
    } finally {
      setUpdating(false);
    }
  }, [newStatus, order?.status, id]);

  const VND = (n: string | number) => Number(n).toLocaleString('vi-VN') + ' đ';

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
        <Link href="/admin/orders" className="text-blue-600 hover:underline mt-2 inline-block">← Quay lại</Link>
      </div>
    );
  }

  if (!order) return null;

  return (
    <div>
      <Link href="/admin/orders" className="text-green-600 hover:underline text-sm mb-4 inline-block">
        ← Quay lại danh sách
      </Link>

      <h1 className="text-2xl font-bold mb-6">Đơn hàng #{order.id}</h1>

      {/* Status update */}
      <div className="bg-white rounded-xl shadow-sm border p-5 mb-6">
        <div className="flex flex-wrap items-center gap-4">
          <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${statusStyles[order.status] || ''}`}>
            {order.status_display}
          </span>
          <span className="text-neutral-400">→</span>
          <select
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm"
          >
            {STATUS_CHOICES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          <button
            onClick={handleUpdateStatus}
            disabled={updating || newStatus === order.status}
            className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50 transition-colors"
          >
            {updating ? 'Đang cập nhật...' : 'Cập nhật'}
          </button>
          {updateMsg && <span className="text-sm">{updateMsg}</span>}
        </div>
      </div>

      {/* Order info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm border p-5">
          <h3 className="font-semibold mb-3">Thông tin khách hàng</h3>
          <p><span className="text-neutral-500">Họ tên:</span> {order.full_name}</p>
          <p><span className="text-neutral-500">SĐT:</span> {order.phone}</p>
          <p><span className="text-neutral-500">Địa chỉ:</span> {order.address}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border p-5">
          <h3 className="font-semibold mb-3">Thông tin đơn hàng</h3>
          <p><span className="text-neutral-500">Ngày đặt:</span> {new Date(order.created_at).toLocaleString('vi-VN')}</p>
          <p><span className="text-neutral-500">Số món:</span> {order.item_count}</p>
          <p className="text-lg font-bold text-green-700 mt-2">{VND(order.total_price)}</p>
        </div>
      </div>

      {/* Items */}
      <div className="bg-white rounded-xl shadow-sm border">
        <div className="p-4 border-b font-semibold">Sản phẩm ({order.items.length})</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 text-neutral-500">
              <tr>
                <th className="text-left p-3 font-medium">Sản phẩm</th>
                <th className="text-center p-3 font-medium">Số lượng</th>
                <th className="text-right p-3 font-medium">Đơn giá</th>
                <th className="text-right p-3 font-medium">Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.id} className="border-t">
                  <td className="p-3">
                    <Link href={`/store/${item.plant}`} className="text-green-600 hover:underline">
                      {item.plant_name}
                    </Link>
                  </td>
                  <td className="p-3 text-center">{item.quantity}</td>
                  <td className="p-3 text-right">{VND(item.price)}</td>
                  <td className="p-3 text-right font-medium">{VND(Number(item.price) * item.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
