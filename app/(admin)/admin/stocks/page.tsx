"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { fetchApi } from "@/shared/lib/api";
import { Layers, Plus, Trash2, Edit, Loader2, X, Search, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/atoms/button";
import { Input } from "@/shared/components/atoms/input";

interface Stock {
  id: number;
  branch: number;
  branch_name: string;
  plant: number;
  plant_name: string;
  quantity: number;
  last_updated: string;
}

interface Branch {
  id: number;
  name: string;
}

interface Plant {
  id: number;
  name: string;
  price: string;
}

export default function AdminStocksPage() {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [plants, setPlants] = useState<Plant[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBranchFilter, setSelectedBranchFilter] = useState<string>("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [currentId, setCurrentId] = useState<number | null>(null);

  const [form, setForm] = useState({
    branch: "",
    plant: "",
    quantity: "0",
  });

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteStockInfo, setDeleteStockInfo] = useState<{ id: number; plantName: string; branchName: string } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [stocksRes, branchesRes, plantsRes] = await Promise.all([
        fetchApi<{ status: string; data: Stock[] }>("/admin/stocks/"),
        fetchApi<{ status: string; data: Branch[] }>("/admin/branches/"),
        fetchApi<{ status: string; data: Plant[] }>("/admin/plants/"),
      ]);

      if (stocksRes.status === "success") setStocks(stocksRes.data);
      if (branchesRes.status === "success") setBranches(branchesRes.data);
      if (plantsRes.status === "success") setPlants(plantsRes.data);
    } catch (e: any) {
      setError(e.message || "Không thể tải dữ liệu tồn kho");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleOpenCreate = () => {
    setModalMode("create");
    setCurrentId(null);
    setForm({
      branch: branches[0]?.id ? String(branches[0].id) : "",
      plant: plants[0]?.id ? String(plants[0].id) : "",
      quantity: "0",
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (stock: Stock) => {
    setModalMode("edit");
    setCurrentId(stock.id);
    setForm({
      branch: String(stock.branch),
      plant: String(stock.plant),
      quantity: String(stock.quantity),
    });
    setIsModalOpen(true);
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseInt(form.quantity, 10);
    if (isNaN(qty) || qty < 0) {
      toast.error("Số lượng phải là số nguyên lớn hơn hoặc bằng 0");
      return;
    }

    setSaving(true);
    try {
      let res;
      if (modalMode === "create") {
        res = await fetchApi<{ status: string; message: string }>("/admin/stocks/create/", {
          method: "POST",
          body: JSON.stringify({
            branch: parseInt(form.branch, 10),
            plant: parseInt(form.plant, 10),
            quantity: qty,
          }),
        });
        toast.success(res.message || "Thêm tồn kho thành công!");
      } else {
        res = await fetchApi<{ status: string; message: string }>(`/admin/stocks/${currentId}/`, {
          method: "PATCH",
          body: JSON.stringify({
            quantity: qty,
          }),
        });
        toast.success(res.message || "Cập nhật số lượng tồn kho thành công!");
      }

      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      toast.error(err.message || "Lỗi khi lưu tồn kho (Lưu ý: Không được trùng lặp Cây - Chi nhánh)");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id: number, plantName: string, branchName: string) => {
    setDeleteStockInfo({ id, plantName, branchName });
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (!deleteStockInfo) return;
    const { id } = deleteStockInfo;
    setDeleting(id);
    setShowDeleteConfirm(false);
    try {
      await fetchApi(`/admin/stocks/${id}/delete/`, { method: "DELETE" });
      toast.success("Xóa bản ghi tồn kho thành công!");
      setStocks((prev) => prev.filter((s) => s.id !== id));
    } catch (err: any) {
      toast.error(err.message || "Không thể xóa tồn kho");
    } finally {
      setDeleting(null);
      setDeleteStockInfo(null);
    }
  };

  const filteredStocks = useMemo(() => {
    return stocks.filter((s) => {
      const matchesSearch =
        s.plant_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.branch_name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesBranch = selectedBranchFilter === "" || String(s.branch) === selectedBranchFilter;
      return matchesSearch && matchesBranch;
    });
  }, [stocks, searchQuery, selectedBranchFilter]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3 animate-fade-in-up">
          <Loader2 className="w-10 h-10 text-green-600 animate-spin" />
          <p className="text-sm text-neutral-500">Đang tải dữ liệu tồn kho...</p>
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
          <Button onClick={loadData} variant="outline" size="sm" className="mt-2 text-red-700 border-red-300">
            Thử lại
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-neutral-900 dark:text-neutral-50">
            <Layers className="w-6 h-6 text-green-600" />
            Quản lý tồn kho chi nhánh
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Theo dõi và cập nhật số lượng cây cảnh tại các cửa hàng ({filteredStocks.length} bản ghi)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={loadData}
            variant="outline"
            size="icon"
            className="rounded-lg h-9 w-9 text-neutral-500 hover:text-green-600"
            title="Làm mới dữ liệu"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
          <Button
            onClick={handleOpenCreate}
            className="bg-green-600 hover:bg-green-700 text-white font-medium gap-2 active:scale-95 transition-transform cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Gán sản phẩm vào kho
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white dark:bg-neutral-900 p-4 rounded-xl border border-neutral-200/60 dark:border-neutral-800/60 shadow-sm">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo tên cây, tên chi nhánh..."
            className="pl-9 w-full text-sm"
          />
        </div>
        <div>
          <select
            value={selectedBranchFilter}
            onChange={(e) => setSelectedBranchFilter(e.target.value)}
            className="w-full h-[38px] rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 px-3 py-2 text-sm text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-green-500/20"
          >
            <option value="">Tất cả chi nhánh</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Stocks Table */}
      {filteredStocks.length === 0 ? (
        <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-sm border border-neutral-200/60 dark:border-neutral-800/60 p-12 text-center animate-scale-in">
          <span className="text-5xl block mb-4">📦</span>
          <p className="text-neutral-500 font-medium">Không tìm thấy tồn kho nào</p>
          <p className="text-neutral-400 text-sm mt-1">Thử thay đổi bộ lọc hoặc gán cây mới vào chi nhánh.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-sm border border-neutral-200/60 dark:border-neutral-800/60 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-neutral-50 dark:bg-neutral-950 text-neutral-500 border-b border-neutral-200/60 dark:border-neutral-800/60">
                <tr>
                  <th className="text-left p-4 font-medium w-16">ID</th>
                  <th className="text-left p-4 font-medium">Chi nhánh</th>
                  <th className="text-left p-4 font-medium">Sản phẩm (Cây cảnh)</th>
                  <th className="text-right p-4 font-medium w-32">Số lượng tồn</th>
                  <th className="text-left p-4 font-medium hidden md:table-cell">Cập nhật cuối</th>
                  <th className="text-center p-4 font-medium w-32">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60">
                {filteredStocks.map((stock, i) => (
                  <tr
                    key={stock.id}
                    className="hover:bg-green-50/20 dark:hover:bg-neutral-800/20 transition-colors animate-fade-in"
                    style={{ animationDelay: `${i * 0.02}s` }}
                  >
                    <td className="p-4 text-neutral-400">#{stock.id}</td>
                    <td className="p-4 font-medium text-neutral-900 dark:text-neutral-100">
                      {stock.branch_name}
                    </td>
                    <td className="p-4 font-bold text-green-700 dark:text-green-500">
                      {stock.plant_name}
                    </td>
                    <td className="p-4 text-right font-mono font-bold text-neutral-800 dark:text-neutral-200">
                      {stock.quantity === 0 ? (
                        <span className="text-red-500 bg-red-50 dark:bg-red-950/20 px-2 py-0.5 rounded-full text-xs">Hết hàng</span>
                      ) : (
                        stock.quantity.toLocaleString()
                      )}
                    </td>
                    <td className="p-4 text-neutral-500 dark:text-neutral-400 text-xs hidden md:table-cell">
                      {new Date(stock.last_updated).toLocaleString("vi-VN")}
                    </td>
                    <td className="p-4 text-center space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => handleOpenEdit(stock)}
                        className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:hover:bg-blue-950/30 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        Sửa số lượng
                      </button>
                      <button
                        onClick={() => handleDelete(stock.id, stock.plant_name, stock.branch_name)}
                        disabled={deleting === stock.id}
                        className="inline-flex items-center gap-1 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 px-2.5 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        {deleting === stock.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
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

      {/* Add / Edit Dialog Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-scale-in">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-neutral-100 dark:border-neutral-800">
              <h3 className="font-bold text-lg text-neutral-900 dark:text-neutral-50 flex items-center gap-2">
                <Layers className="w-5 h-5 text-green-600" />
                {modalMode === "create" ? "Gán sản phẩm vào chi nhánh" : "Cập nhật số lượng tồn kho"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-neutral-600 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {modalMode === "create" ? (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                      Chọn Chi nhánh *
                    </label>
                    <select
                      name="branch"
                      value={form.branch}
                      onChange={handleTextChange}
                      required
                      className="w-full rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 px-3 py-2.5 text-sm text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-green-500/20"
                    >
                      {branches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                      Chọn Sản phẩm *
                    </label>
                    <select
                      name="plant"
                      value={form.plant}
                      onChange={handleTextChange}
                      required
                      className="w-full rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 px-3 py-2.5 text-sm text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-green-500/20"
                    >
                      {plants.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({Number(p.price).toLocaleString("vi-VN")} đ)
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              ) : (
                <div className="bg-neutral-50 dark:bg-neutral-950/40 p-4 rounded-xl space-y-2 border border-neutral-200/50 dark:border-neutral-800/50">
                  <p className="text-xs text-neutral-400 font-medium uppercase tracking-wider">Thông tin sản phẩm</p>
                  <div>
                    <span className="text-xs text-neutral-500">Chi nhánh:</span>
                    <p className="font-bold text-neutral-800 dark:text-neutral-200">
                      {stocks.find((s) => s.id === currentId)?.branch_name}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-neutral-500">Cây cảnh:</span>
                    <p className="font-bold text-green-700 dark:text-green-500">
                      {stocks.find((s) => s.id === currentId)?.plant_name}
                    </p>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Số lượng tồn kho *
                </label>
                <Input
                  type="number"
                  name="quantity"
                  value={form.quantity}
                  onChange={handleTextChange}
                  required
                  min="0"
                  placeholder="Ví dụ: 10, 50"
                  className="w-full"
                />
              </div>

              {/* Modal Actions */}
              <div className="pt-4 flex justify-end gap-2 border-t border-neutral-100 dark:border-neutral-800 -mx-5 -mb-5 p-5 bg-neutral-50 dark:bg-neutral-950/50">
                <Button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  variant="outline"
                  className="cursor-pointer"
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-green-600 hover:bg-green-700 text-white font-medium min-w-[100px] cursor-pointer"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Lưu lại"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Delete Confirmation Dialog */}
      {showDeleteConfirm && deleteStockInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 w-full max-w-sm rounded-2xl shadow-xl overflow-hidden animate-scale-in p-6 space-y-4">
            <div className="flex items-center gap-3 text-red-600 dark:text-red-500">
              <div className="w-10 h-10 rounded-full bg-red-50 dark:bg-red-950/30 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-neutral-900 dark:text-neutral-50">Xác nhận xóa tồn kho</h3>
                <p className="text-xs text-neutral-500 mt-0.5">Hành động này không thể hoàn tác.</p>
              </div>
            </div>

            <div className="text-sm text-neutral-650 dark:text-neutral-400 space-y-2">
              <p>Bạn có chắc chắn muốn xóa tồn kho của cây:</p>
              <p className="font-bold text-green-700 dark:text-green-500">{deleteStockInfo.plantName}</p>
              <p>tại chi nhánh <span className="font-semibold text-neutral-800 dark:text-neutral-200">{deleteStockInfo.branchName}</span> không?</p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setDeleteStockInfo(null);
                }}
                variant="outline"
                className="cursor-pointer text-xs"
              >
                Hủy bỏ
              </Button>
              <Button
                type="button"
                onClick={confirmDelete}
                className="bg-red-600 hover:bg-red-700 text-white font-medium cursor-pointer text-xs"
              >
                Xác nhận xóa
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
