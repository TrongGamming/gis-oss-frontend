'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { fetchApi } from '@/shared/lib/api';
import { toast } from 'sonner';
import { AlertTriangle, Clock, CheckSquare, Truck, CheckCircle2, XCircle, ArrowLeft, Loader2, Printer } from 'lucide-react';
import { Button } from '@/shared/components/atoms/button';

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
  { value: 'PENDING', label: 'Chờ xử lý', icon: Clock, color: 'text-amber-600' },
  { value: 'CONFIRMED', label: 'Đã xác nhận', icon: CheckSquare, color: 'text-blue-600' },
  { value: 'SHIPPING', label: 'Đang giao hàng', icon: Truck, color: 'text-indigo-600' },
  { value: 'COMPLETED', label: 'Hoàn thành', icon: CheckCircle2, color: 'text-green-600' },
  { value: 'CANCELLED', label: 'Đã hủy', icon: XCircle, color: 'text-red-600' },
];

const statusStyles: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400',
  CONFIRMED: 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400',
  SHIPPING: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400',
  COMPLETED: 'bg-green-100 text-green-700 dark:bg-green-950/30 dark:text-green-400',
  CANCELLED: 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400',
};

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [updating, setUpdating] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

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
    setShowConfirmModal(false);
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
      toast.success("Cập nhật trạng thái đơn hàng thành công!");
    } catch (e: any) {
      toast.error(e.message || "Lỗi cập nhật trạng thái đơn hàng");
    } finally {
      setUpdating(false);
    }
  }, [newStatus, order?.status, id]);

  const handleOpenConfirmModal = () => {
    if (newStatus === order?.status) return;
    setShowConfirmModal(true);
  };

  const VND = (n: string | number) => Number(n).toLocaleString('vi-VN') + ' đ';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 animate-fade-in">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-10 h-10 text-green-600 animate-spin" />
          <p className="text-sm text-neutral-500">Đang tải chi tiết đơn hàng...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 p-6 rounded-2xl text-red-700 animate-fade-in-down flex items-center gap-3">
        <span className="text-2xl shrink-0">⚠️</span>
        <div>
          <h3 className="font-bold mb-1">Lỗi tải dữ liệu</h3>
          <p className="text-sm">{error}</p>
          <Link href="/admin/orders" className="text-blue-600 hover:underline mt-2 inline-block text-sm">← Quay lại danh sách</Link>
        </div>
      </div>
    );
  }

  if (!order) return null;

  const currentChoice = STATUS_CHOICES.find(s => s.value === order.status);
  const targetChoice = STATUS_CHOICES.find(s => s.value === newStatus);

  return (
    <div className="animate-fade-in-up space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link href="/admin/orders" className="text-green-600 hover:text-green-700 hover:underline text-sm mb-4 inline-flex items-center gap-1.5 font-medium transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Quay lại danh sách
          </Link>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-50">Chi tiết đơn hàng #{order.id}</h1>
        </div>
        <Button
          onClick={() => window.print()}
          className="bg-neutral-800 hover:bg-neutral-900 text-white font-medium text-sm px-4 py-2 cursor-pointer flex items-center gap-2 self-start sm:self-auto shadow-xs active:scale-95 transition-transform"
        >
          <Printer className="w-4 h-4" />
          In hóa đơn
        </Button>
      </div>

      {/* Status update panel */}
      <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-sm border border-neutral-200/60 dark:border-neutral-800/60 p-5">
        <h3 className="font-bold text-sm text-neutral-700 dark:text-neutral-300 mb-3 uppercase tracking-wider">Trạng thái đơn hàng</h3>
        <div className="flex flex-wrap items-center gap-4">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${statusStyles[order.status] || ''}`}>
            {currentChoice && <currentChoice.icon className="w-3.5 h-3.5" />}
            {order.status_display}
          </span>
          <span className="text-neutral-400">→</span>
          <select
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value)}
            className="border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 text-sm bg-white dark:bg-neutral-950 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-green-500/20"
          >
            {STATUS_CHOICES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          <Button
            onClick={handleOpenConfirmModal}
            disabled={updating || newStatus === order.status}
            className="bg-green-600 hover:bg-green-700 text-white font-medium text-sm px-4 py-2 cursor-pointer active:scale-95 transition-transform"
          >
            {updating ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Cập nhật'}
          </Button>
        </div>
      </div>

      {/* Order info grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-sm border border-neutral-200/60 dark:border-neutral-800/60 p-5 space-y-3">
          <h3 className="font-bold text-sm text-neutral-700 dark:text-neutral-300 uppercase tracking-wider border-b border-neutral-100 dark:border-neutral-850 pb-2">Thông tin khách hàng</h3>
          <div className="text-sm space-y-2 text-neutral-600 dark:text-neutral-400">
            <p><span className="font-semibold text-neutral-500">Họ tên:</span> {order.full_name}</p>
            <p><span className="font-semibold text-neutral-500">SĐT:</span> {order.phone}</p>
            <p><span className="font-semibold text-neutral-500">Địa chỉ:</span> {order.address}</p>
          </div>
        </div>
        <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-sm border border-neutral-200/60 dark:border-neutral-800/60 p-5 space-y-3">
          <h3 className="font-bold text-sm text-neutral-700 dark:text-neutral-300 uppercase tracking-wider border-b border-neutral-100 dark:border-neutral-850 pb-2">Thông tin đơn hàng</h3>
          <div className="text-sm space-y-2 text-neutral-600 dark:text-neutral-400">
            <p><span className="font-semibold text-neutral-500">Ngày đặt:</span> {new Date(order.created_at).toLocaleString('vi-VN')}</p>
            <p><span className="font-semibold text-neutral-500">Số lượng:</span> {order.item_count} món</p>
            <div className="pt-2 flex items-baseline gap-2">
              <span className="font-semibold text-neutral-500">Tổng thanh toán:</span>
              <span className="text-xl font-bold text-green-700 dark:text-green-500">{VND(order.total_price)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Items list */}
      <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-sm border border-neutral-200/60 dark:border-neutral-800/60 overflow-hidden">
        <div className="p-4 border-b border-neutral-100 dark:border-neutral-800 font-bold text-neutral-800 dark:text-neutral-200 bg-neutral-50/50 dark:bg-neutral-950/20">Sản phẩm đặt mua</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 dark:bg-neutral-950 text-neutral-500 border-b border-neutral-200/60 dark:border-neutral-800/60">
              <tr>
                <th className="text-left p-4 font-medium">Tên cây cảnh</th>
                <th className="text-center p-4 font-medium w-28">Số lượng</th>
                <th className="text-right p-4 font-medium w-36">Đơn giá</th>
                <th className="text-right p-4 font-medium w-40">Thành tiền</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60 text-neutral-700 dark:text-neutral-300">
              {order.items.map((item) => (
                <tr key={item.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/20 transition-colors">
                  <td className="p-4 font-semibold text-neutral-900 dark:text-neutral-100">
                    <Link href={`/store/${item.plant}`} className="text-green-600 hover:text-green-700 hover:underline">
                      {item.plant_name}
                    </Link>
                  </td>
                  <td className="p-4 text-center font-mono">{item.quantity}</td>
                  <td className="p-4 text-right font-mono">{VND(item.price)}</td>
                  <td className="p-4 text-right font-mono font-bold text-green-600 dark:text-green-500">
                    {VND(Number(item.price) * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Status Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 w-full max-w-sm rounded-2xl shadow-xl overflow-hidden animate-scale-in p-6 space-y-4">
            <div className="flex items-center gap-3 text-amber-600 dark:text-amber-500">
              <div className="w-10 h-10 rounded-full bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-neutral-900 dark:text-neutral-50">Xác nhận đổi trạng thái</h3>
                <p className="text-xs text-neutral-500 mt-0.5">Thay đổi trạng thái tiến trình đơn hàng.</p>
              </div>
            </div>

            <div className="text-sm text-neutral-600 dark:text-neutral-400 space-y-2">
              <p>Bạn có chắc chắn muốn thay đổi trạng thái đơn hàng từ:</p>
              <div className="flex items-center gap-2 font-semibold bg-neutral-50 dark:bg-neutral-950 p-2.5 rounded-lg border border-neutral-100 dark:border-neutral-800 text-xs">
                <span className={`px-2 py-0.5 rounded-full ${statusStyles[order.status]}`}>
                  {order.status_display}
                </span>
                <span>→</span>
                <span className={`px-2 py-0.5 rounded-full ${statusStyles[newStatus]}`}>
                  {targetChoice?.label}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                variant="outline"
                className="cursor-pointer text-xs"
              >
                Hủy bỏ
              </Button>
              <Button
                type="button"
                onClick={handleUpdateStatus}
                className="bg-green-600 hover:bg-green-700 text-white font-medium cursor-pointer text-xs animate-pulse"
              >
                Xác nhận thay đổi
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Cấu trúc In Hóa Đơn và CSS Print cục bộ */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body {
            background: white !important;
            color: black !important;
          }
          body * {
            visibility: hidden;
          }
          .print-invoice-area, .print-invoice-area * {
            visibility: visible !important;
          }
          .print-invoice-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white !important;
            color: black !important;
            padding: 24px;
            box-sizing: border-box;
          }
        }
        @media screen {
          .print-invoice-area {
            display: none;
          }
        }
      ` }} />

      <div className="print-invoice-area text-black font-sans leading-relaxed">
        <div className="text-center mb-6">
          <h2 className="text-xl font-extrabold tracking-wide uppercase">Hệ Thống Cây Cảnh GIS-OSS</h2>
          <p className="text-xs text-neutral-600 mt-1">Sắc xanh cho không gian sống của bạn</p>
          <p className="text-xs text-neutral-500">Đường CMT8, Quận 3, TP. Hồ Chí Minh | Hotline: 0901 234 567</p>
          <div className="border-b border-dashed border-neutral-400 my-4" />
          <h3 className="text-lg font-black tracking-wider uppercase mt-2 text-center">Hóa Đơn Bán Hàng</h3>
          <p className="text-xs text-neutral-500 mt-1">Mã đơn hàng: #{order.id}</p>
          <p className="text-xs text-neutral-500">Ngày đặt hàng: {new Date(order.created_at).toLocaleString('vi-VN')}</p>
        </div>

        <div className="space-y-2 text-sm mb-6 border border-neutral-200 p-4 rounded-xl">
          <p><span className="font-semibold text-neutral-600">Khách hàng:</span> {order.full_name}</p>
          <p><span className="font-semibold text-neutral-600">Số điện thoại:</span> {order.phone}</p>
          <p><span className="font-semibold text-neutral-600">Địa chỉ nhận hàng:</span> {order.address}</p>
        </div>

        <table className="w-full text-left text-sm border-collapse border border-neutral-300 mb-6">
          <thead>
            <tr className="bg-neutral-100 border-b border-neutral-300">
              <th className="p-2 border-r border-neutral-300 font-bold text-center w-12">STT</th>
              <th className="p-2 border-r border-neutral-300 font-bold">Tên sản phẩm</th>
              <th className="p-2 border-r border-neutral-300 font-bold text-center w-20">Số lượng</th>
              <th className="p-2 border-r border-neutral-300 font-bold text-right w-28">Đơn giá</th>
              <th className="p-2 font-bold text-right w-32">Thành tiền</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, idx) => (
              <tr key={item.id} className="border-b border-neutral-300">
                <td className="p-2 border-r border-neutral-300 text-center">{idx + 1}</td>
                <td className="p-2 border-r border-neutral-300 font-semibold">{item.plant_name}</td>
                <td className="p-2 border-r border-neutral-300 text-center font-mono">{item.quantity}</td>
                <td className="p-2 border-r border-neutral-300 text-right font-mono">{VND(item.price)}</td>
                <td className="p-2 text-right font-bold font-mono">{VND(Number(item.price) * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end mb-8">
          <div className="w-80 text-sm space-y-2">
            <div className="flex justify-between border-b border-neutral-200 pb-1">
              <span className="text-neutral-500">Tổng tiền hàng:</span>
              <span className="font-semibold">{VND(order.total_price)}</span>
            </div>
            <div className="flex justify-between border-b border-neutral-200 pb-1">
              <span className="text-neutral-500">Phí vận chuyển:</span>
              <span className="font-semibold">Miễn phí</span>
            </div>
            <div className="flex justify-between pt-1 text-base font-bold text-green-700">
              <span>Tổng thanh toán:</span>
              <span>{VND(order.total_price)}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-center text-sm pt-8 border-t border-dashed border-neutral-300 mt-12">
          <div>
            <p className="font-bold">Khách hàng</p>
            <p className="text-xs text-neutral-400 italic mt-0.5">(Ký và ghi rõ họ tên)</p>
            <div className="h-16" />
            <p className="font-semibold text-neutral-800">{order.full_name}</p>
          </div>
          <div>
            <p className="font-bold">Người lập phiếu</p>
            <p className="text-xs text-neutral-400 italic mt-0.5">(Ký và ghi rõ họ tên)</p>
            <div className="h-16" />
            <p className="font-semibold text-neutral-800">Hệ thống GIS-OSS</p>
          </div>
        </div>
      </div>
    </div>
  );
}
