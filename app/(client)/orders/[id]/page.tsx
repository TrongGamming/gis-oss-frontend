"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { fetchApi } from "@/shared/lib/api";
import { Button } from "@/shared/components/atoms/button";
import { Breadcrumb } from "@/shared/components/atoms/breadcrumb";
import { ArrowLeft, Package, MapPin, Phone, User, Loader2, XCircle, Printer, AlertTriangle } from "lucide-react";

interface OrderItem {
  id: number;
  plant_name: string;
  quantity: number;
  price: string;
  plant: number;
  order: number;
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

const statusStyles: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-700 border-amber-200",
  CONFIRMED: "bg-blue-100 text-blue-700 border-blue-200",
  SHIPPING: "bg-indigo-100 text-indigo-700 border-indigo-200",
  COMPLETED: "bg-green-100 text-green-700 border-green-200",
  CANCELLED: "bg-red-100 text-red-700 border-red-200",
};

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    fetchApi<Order>(`/orders/${id}/`)
      .then(setOrder)
      .catch((e) => setError(e.message || "Không thể tải chi tiết đơn hàng"))
      .finally(() => setLoading(false));
  }, [id, user]);

  const handleCancel = () => {
    setShowCancelConfirm(true);
  };

  const confirmCancel = async () => {
    setShowCancelConfirm(false);
    setCancelling(true);
    try {
      const res = await fetchApi<{ status: string; message: string }>(
        `/orders/${id}/cancel/`,
        { method: "POST" }
      );
      if (res.status === "success") {
        setOrder((prev) => (prev ? { ...prev, status: "CANCELLED", status_display: "Đã hủy" } : prev));
      } else {
        setError((res as any).message || "Hủy đơn thất bại");
      }
    } catch (e: any) {
      setError(e.message || "Lỗi kết nối");
    } finally {
      setCancelling(false);
    }
  };

  const formattedPrice = (price: string | number) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(Number(price));

  if (authLoading || loading) {
    return (
      <div className="container mx-auto px-4 py-20 flex flex-col items-center gap-4 animate-fade-in">
        <Loader2 className="w-10 h-10 text-green-600 animate-spin" />
        <p className="text-neutral-500">Đang tải...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-20 text-center animate-scale-in">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-neutral-100 mb-6">
          <User className="w-10 h-10 text-neutral-300" />
        </div>
        <p className="text-xl font-semibold text-neutral-700 mb-2">Vui lòng đăng nhập</p>
        <Link href="/login">
          <Button size="lg">Đăng nhập</Button>
        </Link>
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="container mx-auto px-4 py-20 text-center animate-scale-in">
        <p className="text-red-500 mb-4 text-lg">{error}</p>
        <Link href="/orders">
          <Button variant="outline" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Quay lại
          </Button>
        </Link>
      </div>
    );
  }

  if (!order) return null;

  return (
    <div className="container mx-auto px-4 py-6 sm:py-10 max-w-2xl animate-fade-in-up">
      <Breadcrumb items={[{ label: "Đơn hàng", href: "/orders" }, { label: `#${order.id}` }]} />

      <Link
        href="/orders"
        className="text-green-600 hover:text-green-700 hover:underline mb-6 inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Quay lại danh sách
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2">
          <Package className="w-7 h-7 text-green-600" />
          Đơn hàng #{order.id}
        </h1>
        <Button
          onClick={() => window.print()}
          variant="outline"
          className="gap-2 cursor-pointer font-semibold w-full sm:w-auto shadow-xs active:scale-95 border-neutral-200 dark:border-neutral-800"
        >
          <Printer className="w-4 h-4" />
          In hóa đơn
        </Button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-2xl mb-4 text-red-700 text-sm animate-fade-in-down flex items-center gap-3">
          <span className="text-lg shrink-0">⚠️</span>
          {error}
        </div>
      )}

      {/* Status & Total */}
      <div className="bg-white border border-neutral-100 rounded-2xl p-5 sm:p-6 shadow-sm mb-6 animate-scale-in">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
          <span
            className={`inline-block px-3 py-1.5 rounded-full text-sm font-semibold border ${statusStyles[order.status] || ""}`}
          >
            {order.status_display}
          </span>
          <span className="text-xl sm:text-2xl font-bold text-green-700">
            {formattedPrice(order.total_price)}
          </span>
        </div>
        <p className="text-sm text-neutral-500">
          Ngày đặt:{" "}
          {new Date(order.created_at).toLocaleString("vi-VN", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      </div>

      {/* Delivery info */}
      <div className="bg-white border border-neutral-100 rounded-2xl p-5 sm:p-6 shadow-sm mb-6 animate-fade-in-up">
        <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-green-600" />
          Thông tin giao hàng
        </h3>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <User className="w-4 h-4 text-neutral-400" />
            <div>
              <p className="text-xs text-neutral-400">Người nhận</p>
              <p className="font-medium">{order.full_name}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-4 h-4 text-neutral-400" />
            <div>
              <p className="text-xs text-neutral-400">Số điện thoại</p>
              <p className="font-medium">{order.phone}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <MapPin className="w-4 h-4 text-neutral-400" />
            <div>
              <p className="text-xs text-neutral-400">Địa chỉ</p>
              <p className="font-medium">{order.address}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="bg-white border border-neutral-100 rounded-2xl p-5 sm:p-6 shadow-sm mb-6 animate-fade-in-up">
        <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
          <Package className="w-5 h-5 text-green-600" />
          Sản phẩm ({order.items.length})
        </h3>
        <div className="space-y-3">
          {order.items.map((item) => (
            <div key={item.id} className="flex justify-between items-center py-2 border-b border-neutral-100 last:border-0">
              <div>
                <Link
                  href={`/store/${item.plant}`}
                  className="font-semibold hover:text-green-600 transition-colors"
                >
                  {item.plant_name}
                </Link>
                <span className="text-neutral-400 ml-2">× {item.quantity}</span>
              </div>
              <span className="font-bold text-green-700">
                {formattedPrice(Number(item.price) * item.quantity)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Cancel button */}
      {order.status === "PENDING" && (
        <Button
          variant="outline"
          className="text-red-600 border-red-300 hover:bg-red-50 w-full sm:w-auto gap-2 animate-fade-in"
          onClick={handleCancel}
          disabled={cancelling}
        >
          {cancelling ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Đang hủy...
            </>
          ) : (
            <>
              <XCircle className="w-4 h-4" />
              Hủy đơn hàng
            </>
          )}
        </Button>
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
          <h3 className="text-lg font-black tracking-wider uppercase mt-2 text-center">Hóa Đơn Mua Hàng</h3>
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
                <td className="p-2 border-r border-neutral-300 text-right font-mono">{formattedPrice(item.price)}</td>
                <td className="p-2 text-right font-bold font-mono">{formattedPrice(Number(item.price) * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end mb-8">
          <div className="w-80 text-sm space-y-2">
            <div className="flex justify-between border-b border-neutral-200 pb-1">
              <span className="text-neutral-500">Tổng tiền hàng:</span>
              <span className="font-semibold">{formattedPrice(order.total_price)}</span>
            </div>
            <div className="flex justify-between border-b border-neutral-200 pb-1">
              <span className="text-neutral-500">Phí vận chuyển:</span>
              <span className="font-semibold">Miễn phí</span>
            </div>
            <div className="flex justify-between pt-1 text-base font-bold text-green-700">
              <span>Tổng thanh toán:</span>
              <span>{formattedPrice(order.total_price)}</span>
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

      {/* Custom Cancel Confirmation Dialog */}
      {showCancelConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 w-full max-w-sm rounded-2xl shadow-xl overflow-hidden animate-scale-in p-6 space-y-4">
            <div className="flex items-center gap-3 text-red-600 dark:text-red-500">
              <div className="w-10 h-10 rounded-full bg-red-50 dark:bg-red-950/30 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-neutral-900 dark:text-neutral-50">Yêu cầu hủy đơn hàng</h3>
                <p className="text-xs text-neutral-500 mt-0.5">Xác nhận hủy đơn hàng này.</p>
              </div>
            </div>

            <div className="text-sm text-neutral-650 dark:text-neutral-450 space-y-2">
              <p>Bạn có chắc chắn muốn hủy đơn hàng <span className="font-bold text-neutral-850 dark:text-neutral-100">#{order.id}</span> không?</p>
              <p className="text-xs text-neutral-400">Các sản phẩm đã đặt sẽ được tự động hoàn lại số lượng về kho hàng chi nhánh.</p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                onClick={() => setShowCancelConfirm(false)}
                variant="outline"
                className="cursor-pointer text-xs"
              >
                Hủy bỏ
              </Button>
              <Button
                type="button"
                onClick={confirmCancel}
                className="bg-red-600 hover:bg-red-700 text-white font-medium cursor-pointer text-xs"
              >
                Xác nhận hủy đơn
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
