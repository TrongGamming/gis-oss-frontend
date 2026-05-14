"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { fetchApi } from "@/shared/lib/api";
import { Leaf, Trash2, Loader2 } from "lucide-react";

interface Plant {
  id: number;
  name: string;
  price: string;
  category_name: string;
}

export default function AdminProductsPage() {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<number | null>(null);

  useEffect(() => {
    fetchApi<{ status: string; data: Plant[] }>("/admin/plants/")
      .then((res) => setPlants(res.data))
      .catch((e) => setError(e.message || "Không thể tải danh sách sản phẩm"))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = useCallback(async (plantId: number) => {
    if (!confirm(`Xóa sản phẩm #${plantId}? Hành động này không thể hoàn tác.`)) return;
    setDeleting(plantId);
    try {
      await fetchApi(`/admin/plants/${plantId}/delete/`, { method: "DELETE" });
      setPlants((prev) => prev.filter((p) => p.id !== plantId));
    } catch (e: any) {
      alert(e.message || "Không thể xóa sản phẩm");
    } finally {
      setDeleting(null);
    }
  }, []);

  const VND = (n: string) => Number(n).toLocaleString("vi-VN") + " đ";

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3 animate-fade-in-up">
          <Loader2 className="w-10 h-10 text-green-600 animate-spin" />
          <p className="text-sm text-neutral-500">Đang tải sản phẩm...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 p-6 rounded-2xl text-red-700 animate-fade-in-down flex items-center gap-3">
        <span className="text-2xl shrink-0">⚠️</span>
        <div>
          <h3 className="font-bold mb-1">Lỗi</h3>
          <p className="text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Leaf className="w-6 h-6 text-green-600" />
            Quản lý sản phẩm
          </h1>
          <p className="text-sm text-neutral-500 mt-1">{plants.length} sản phẩm</p>
        </div>
      </div>

      {plants.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-12 text-center animate-scale-in">
          <span className="text-5xl block mb-4">🌱</span>
          <p className="text-neutral-400">Chưa có sản phẩm nào</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-neutral-50 text-neutral-500 border-b">
                <tr>
                  <th className="text-left p-3 sm:p-4 font-medium w-16">ID</th>
                  <th className="text-left p-3 sm:p-4 font-medium">Tên sản phẩm</th>
                  <th className="text-left p-3 sm:p-4 font-medium hidden sm:table-cell">Danh mục</th>
                  <th className="text-right p-3 sm:p-4 font-medium">Giá</th>
                  <th className="text-center p-3 sm:p-4 font-medium w-24">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {plants.map((p, i) => (
                  <tr
                    key={p.id}
                    className="border-t hover:bg-green-50/50 transition-colors animate-fade-in"
                    style={{ animationDelay: `${i * 0.03}s` }}
                  >
                    <td className="p-3 sm:p-4 text-neutral-400">#{p.id}</td>
                    <td className="p-3 sm:p-4">
                      <Link href={`/store/${p.id}`} className="font-semibold text-green-600 hover:underline text-sm">
                        {p.name}
                      </Link>
                    </td>
                    <td className="p-3 sm:p-4 text-neutral-500 hidden sm:table-cell">{p.category_name}</td>
                    <td className="p-3 sm:p-4 text-right font-bold text-green-700">{VND(p.price)}</td>
                    <td className="p-3 sm:p-4 text-center">
                      <button
                        onClick={() => handleDelete(p.id)}
                        disabled={deleting === p.id}
                        className="inline-flex items-center gap-1 text-red-500 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded-lg text-xs font-semibold disabled:opacity-50 transition-colors"
                      >
                        {deleting === p.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Trash2 className="w-3 h-3" />
                        )}
                        Xóa
                      </button>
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
