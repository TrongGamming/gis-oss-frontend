"use client";

import { useState, useEffect } from "react";
import { fetchApi } from "@/shared/lib/api";
import { Leaf, Package, Store, DollarSign, TrendingUp } from "lucide-react";

interface Stats {
  total_plants: number;
  total_orders: number;
  total_branches: number;
  total_revenue: number;
}

interface Plant {
  id: number;
  name: string;
  price: string;
  category_name: string;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recent, setRecent] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchApi<{ status: string; data: { stats: Stats; recent_plants: Plant[] } }>("/admin/dashboard/")
      .then((res) => {
        setStats(res.data.stats);
        setRecent(res.data.recent_plants);
      })
      .catch((e) => setError(e.message || "Không thể tải dashboard"))
      .finally(() => setLoading(false));
  }, []);

  const VND = (n: number | string) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(Number(n));

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3 animate-fade-in-up">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-neutral-200 border-t-green-600" />
          <p className="text-sm text-neutral-500">Đang tải dashboard...</p>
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
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const statCards = [
    { label: "Sản phẩm", value: stats.total_plants, icon: Leaf, color: "from-green-500 to-emerald-600", bg: "bg-green-50" },
    { label: "Đơn hàng", value: stats.total_orders, icon: Package, color: "from-blue-500 to-indigo-600", bg: "bg-blue-50" },
    { label: "Chi nhánh", value: stats.total_branches, icon: Store, color: "from-purple-500 to-violet-600", bg: "bg-purple-50" },
    { label: "Doanh thu", value: VND(stats.total_revenue), icon: DollarSign, color: "from-amber-500 to-orange-600", bg: "bg-amber-50" },
  ];

  return (
    <div className="animate-fade-in-up">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-green-600" />
            Tổng quan
          </h1>
          <p className="text-sm text-neutral-500 mt-1">Số liệu thống kê hệ thống</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {statCards.map(({ label, value, icon: Icon, bg }, i) => (
          <div
            key={label}
            className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-5 hover:shadow-md transition-all duration-300 hover:-translate-y-1 animate-scale-in"
            style={{ animationDelay: `${i * 0.08}s` }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center`}>
                <Icon className="w-5 h-5 text-green-600" />
              </div>
              <span className="text-2xl font-extrabold text-neutral-800">
                {typeof value === "string" ? value : (value as number).toLocaleString("vi-VN")}
              </span>
            </div>
            <p className="text-sm font-medium text-neutral-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 overflow-hidden animate-fade-in-up" style={{ animationDelay: "0.3s" }}>
        <div className="p-4 sm:p-5 border-b border-neutral-100 font-semibold text-neutral-700 flex items-center gap-2">
          <Leaf className="w-5 h-5 text-green-600" />
          Sản phẩm mới nhất
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 text-neutral-500">
              <tr>
                <th className="text-left p-3 sm:p-4 font-medium">Tên sản phẩm</th>
                <th className="text-left p-3 sm:p-4 font-medium hidden sm:table-cell">Danh mục</th>
                <th className="text-right p-3 sm:p-4 font-medium">Giá</th>
              </tr>
            </thead>
            <tbody>
              {recent.length === 0 ? (
                <tr>
                  <td colSpan={3} className="p-8 text-center text-neutral-400">
                    <span className="text-3xl block mb-2">🌱</span>
                    Chưa có sản phẩm nào
                  </td>
                </tr>
              ) : (
                recent.map((p, i) => (
                  <tr
                    key={p.id}
                    className="border-t hover:bg-green-50/50 transition-colors animate-fade-in"
                    style={{ animationDelay: `${0.35 + i * 0.04}s` }}
                  >
                    <td className="p-3 sm:p-4 font-medium">{p.name}</td>
                    <td className="p-3 sm:p-4 text-neutral-500 hidden sm:table-cell">{p.category_name}</td>
                    <td className="p-3 sm:p-4 text-right font-bold text-green-700">{VND(p.price)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
