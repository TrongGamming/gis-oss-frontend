"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { fetchApi } from "@/shared/lib/api";
import { Button } from "@/shared/components/atoms/button";
import { Breadcrumb } from "@/shared/components/atoms/breadcrumb";
import { 
  Package, 
  Loader2, 
  ShoppingBag, 
  Clock, 
  CheckSquare, 
  Truck, 
  CheckCircle2, 
  XCircle, 
  ArrowRight,
  Calendar
} from "lucide-react";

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
  PENDING: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/50",
  CONFIRMED: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/50",
  SHIPPING: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-900/50",
  COMPLETED: "bg-green-50 text-green-700 border-green-200 dark:bg-green-950/20 dark:text-green-400 dark:border-green-900/50",
  CANCELLED: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/50",
};

const STATUS_TABS = [
  { value: "ALL", label: "Tất cả" },
  { value: "PENDING", label: "Chờ xử lý", icon: Clock },
  { value: "CONFIRMED", label: "Đã xác nhận", icon: CheckSquare },
  { value: "SHIPPING", label: "Đang giao", icon: Truck },
  { value: "COMPLETED", label: "Đã giao", icon: CheckCircle2 },
  { value: "CANCELLED", label: "Đã hủy", icon: XCircle },
];

export default function OrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("ALL");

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

  // Lọc danh sách đơn hàng theo tab đã chọn (Memoized)
  const filteredOrders = useMemo(() => {
    if (activeTab === "ALL") return orders;
    return orders.filter((o) => o.status === activeTab);
  }, [orders, activeTab]);

  if (authLoading || loading) {
    return (
      <div className="container mx-auto px-4 py-20 flex flex-col items-center gap-4 animate-fade-in">
        <Loader2 className="w-10 h-10 text-green-600 animate-spin" />
        <p className="text-neutral-500 text-sm">Đang tải lịch sử mua hàng...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-20 text-center animate-scale-in">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-neutral-100 dark:bg-neutral-850 mb-6">
          <Package className="w-10 h-10 text-neutral-300 dark:text-neutral-700" />
        </div>
        <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-200 mb-2">Vui lòng đăng nhập</h3>
        <p className="text-neutral-500 dark:text-neutral-400 mb-6 max-w-sm mx-auto text-sm">
          Đăng nhập vào tài khoản của bạn để xem và quản lý lịch sử đơn hàng.
        </p>
        <Link href="/login">
          <Button size="lg" className="font-semibold cursor-pointer">Đăng nhập</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 sm:py-10 max-w-4xl animate-fade-in-up">
      <Breadcrumb items={[{ label: "Đơn hàng" }]} />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-neutral-50 flex items-center gap-2 tracking-tight">
            <Package className="w-7 h-7 text-green-600 dark:text-green-500" />
            Lịch sử đơn hàng
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Theo dõi trạng thái và lịch sử tất cả đơn đặt hàng của bạn.
          </p>
        </div>
        <Link href="/store">
          <Button variant="outline" size="sm" className="gap-2 cursor-pointer font-semibold border-neutral-200 dark:border-neutral-800">
            <ShoppingBag className="w-4 h-4" />
            Tiếp tục mua sắm
          </Button>
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 p-4 rounded-2xl mb-6 text-red-700 dark:text-red-400 text-sm animate-fade-in-down flex items-center gap-3">
          <span className="text-lg shrink-0">⚠️</span>
          <p className="font-medium">{error}</p>
        </div>
      )}

      {orders.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-100 dark:border-neutral-800 shadow-xs animate-scale-in">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-850 mb-6">
            <Package className="w-10 h-10 text-neutral-300 dark:text-neutral-700" />
          </div>
          <p className="text-lg font-bold text-neutral-700 dark:text-neutral-300 mb-1">Bạn chưa có đơn hàng nào</p>
          <p className="text-sm text-neutral-400 dark:text-neutral-500 mb-6">Hãy chọn cho không gian sống của bạn những chậu cây đẹp nhất nhé!</p>
          <Link href="/store">
            <Button size="lg" className="gap-2 cursor-pointer font-semibold">
              <ShoppingBag className="w-4 h-4" />
              Khám phá cửa hàng
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Tabs bộ lọc trạng thái */}
          <div className="flex gap-2 border-b border-neutral-100 dark:border-neutral-800 pb-1 overflow-x-auto scrollbar-none">
            {STATUS_TABS.map((tab) => {
              const count = tab.value === "ALL" 
                ? orders.length 
                : orders.filter(o => o.status === tab.value).length;
              const isActive = activeTab === tab.value;

              return (
                <button
                  key={tab.value}
                  onClick={() => setActiveTab(tab.value)}
                  className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all border shrink-0 cursor-pointer active:scale-95 ${
                    isActive
                      ? "bg-green-700 text-white border-green-700 dark:bg-green-600 dark:border-green-600"
                      : "bg-neutral-50 hover:bg-neutral-100 border-neutral-200/60 dark:bg-neutral-950 dark:hover:bg-neutral-850 dark:border-neutral-800/80 text-neutral-600 dark:text-neutral-400"
                  }`}
                >
                  {tab.icon && <tab.icon className="w-3.5 h-3.5" />}
                  {tab.label}
                  <span className={`ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] ${
                    isActive 
                      ? "bg-green-800 text-green-100 dark:bg-green-700" 
                      : "bg-neutral-200/60 text-neutral-500 dark:bg-neutral-850 dark:text-neutral-400"
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Danh sách đơn hàng đã lọc */}
          {filteredOrders.length === 0 ? (
            <div className="text-center py-16 bg-neutral-50/50 dark:bg-neutral-950/20 rounded-2xl border border-dashed border-neutral-200 dark:border-neutral-850">
              <p className="text-neutral-400 text-sm font-medium">Không có đơn hàng nào ở trạng thái này.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order, i) => (
                <Link
                  key={order.id}
                  href={`/orders/${order.id}`}
                  className="block bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-2xl p-5 hover:shadow-md hover:border-green-200/60 dark:hover:border-green-900/30 transition-all duration-300 group"
                  style={{ animationDelay: `${i * 0.03}s` }}
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-neutral-800 dark:text-neutral-200 text-lg group-hover:text-green-600 dark:group-hover:text-green-500 transition-colors">
                          Đơn hàng #{order.id}
                        </span>
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusStyles[order.status] || "bg-neutral-100 text-neutral-600 border-neutral-200"}`}>
                          {order.status_display}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-4 text-xs text-neutral-400 dark:text-neutral-500 font-medium">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(order.created_at).toLocaleDateString("vi-VN", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </span>
                        <span>•</span>
                        <span>{order.item_count} món cây cảnh</span>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-end justify-between sm:justify-center w-full sm:w-auto border-t sm:border-0 pt-3 sm:pt-0 border-neutral-100 dark:border-neutral-850 gap-1 shrink-0">
                      <p className="text-green-700 dark:text-green-500 font-bold text-lg font-mono">
                        {formattedPrice(order.total_price)}
                      </p>
                      <span className="text-xs text-neutral-400 group-hover:text-green-600 dark:group-hover:text-green-500 font-bold flex items-center gap-1 transition-colors">
                        Chi tiết <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
