"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { fetchApi } from "@/shared/lib/api";
import { Button } from "@/shared/components/atoms/button";
import { Breadcrumb } from "@/shared/components/atoms/breadcrumb";
import { Package, Loader2, ShoppingBag } from "lucide-react";

interface OrderItem {
  id: number;
  plant_name: string;
  quantity: number;
  price: string;
  plant: number;
  order: number;
  get_subtotal: number;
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

export default function OrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    fetchApi<Order[]>("/orders/history/")
      .then(setOrders)
      .catch((e) => setError(e.message || "Không thể tải lịch sử đơn hàng"))
      .finally(() => setLoading(false));
  }, [user]);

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
          <Package className="w-10 h-10 text-neutral-300" />
        </div>
        <p className="text-xl font-semibold text-neutral-700 mb-2">Vui lòng đăng nhập</p>
        <p className="text-neutral-500 mb-6">Đăng nhập để xem lịch sử đơn hàng của bạn.</p>
        <Link href="/login">
          <Button size="lg">Đăng nhập</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 sm:py-10 animate-fade-in-up">
      <Breadcrumb items={[{ label: "Đơn hàng" }]} />

      <h1 className="text-2xl sm:text-3xl font-extrabold mb-2 flex items-center gap-2">
        <Package className="w-7 h-7 text-green-600" />
        Lịch sử đơn hàng
      </h1>

      {error && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-2xl mb-6 text-red-700 text-sm animate-fade-in-down flex items-center gap-3">
          <span className="text-lg shrink-0">⚠️</span>
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="text-center py-20 animate-scale-in">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-neutral-100 mb-6">
            <Package className="w-12 h-12 text-neutral-300" />
          </div>
          <p className="text-xl font-semibold text-neutral-700 mb-2">Bạn chưa có đơn hàng nào</p>
          <p className="text-neutral-500 mb-6">Hãy bắt đầu mua sắm để tạo đơn hàng đầu tiên!</p>
          <Link href="/store">
            <Button size="lg" className="gap-2">
              <ShoppingBag className="w-4 h-4" />
              Mua sắm ngay
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3 mt-6">
          {orders.map((order, i) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="block bg-white border border-neutral-100 rounded-2xl p-4 sm:p-6 hover:shadow-lg hover:border-green-200 transition-all duration-300 animate-fade-in-up group"
              style={{ animationDelay: `${i * 0.04}s` }}
            >
              <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
                <div className="flex-1">
                  <h3 className="font-bold text-lg group-hover:text-green-700 transition-colors">
                    Đơn hàng #{order.id}
                  </h3>
                  <p className="text-sm text-neutral-500 mt-1">
                    {new Date(order.created_at).toLocaleDateString("vi-VN", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}{" "}
                    • {order.item_count} món
                  </p>
                </div>
                <div className="text-right flex flex-col items-end gap-2">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${statusStyles[order.status] || "bg-neutral-100 text-neutral-600 border-neutral-200"}`}
                  >
                    {order.status_display}
                  </span>
                  <p className="text-green-700 font-bold text-lg">
                    {formattedPrice(order.total_price)}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
