"use client";

import { useState, useEffect, useCallback } from "react";
import { fetchApi } from "@/shared/lib/api";
import { MapPin, Plus, Trash2, Edit, Loader2, X, Phone, Clock, Radio, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/atoms/button";
import { Input } from "@/shared/components/atoms/input";
import dynamic from "next/dynamic";

const BranchMapPicker = dynamic(() => import("./BranchMapPicker"), {
  ssr: false,
  loading: () => (
    <div className="h-[200px] w-full rounded-xl bg-neutral-50 dark:bg-neutral-900/40 flex items-center justify-center border border-dashed border-neutral-300 dark:border-neutral-800">
      <p className="text-neutral-500 text-xs">Đang tải bản đồ...</p>
    </div>
  ),
});

interface Branch {
  id: number;
  name: string;
  address: string;
  phone: string | null;
  delivery_radius: number;
  image: string | null;
  opening_hours: string;
  is_active: boolean;
  lat: number | null;
  lng: number | null;
  created_at: string;
}

export default function AdminBranchesPage() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [currentId, setCurrentId] = useState<number | null>(null);

  const [form, setForm] = useState({
    name: "",
    address: "",
    phone: "",
    delivery_radius: "5000",
    opening_hours: "08:00 - 22:00",
    is_active: true,
  });
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [deleteConfirmName, setDeleteConfirmName] = useState("");

  const loadBranches = useCallback(() => {
    setLoading(true);
    fetchApi<{ status: string; data: Branch[] }>("/admin/branches/")
      .then((res) => {
        if (res.status === "success") {
          setBranches(res.data);
        }
      })
      .catch((e) => setError(e.message || "Không thể tải danh sách chi nhánh"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadBranches();
  }, [loadBranches]);

  const handleOpenCreate = () => {
    setModalMode("create");
    setCurrentId(null);
    setForm({
      name: "",
      address: "",
      phone: "",
      delivery_radius: "5000",
      opening_hours: "08:00 - 22:00",
      is_active: true,
    });
    setLat(null);
    setLng(null);
    setImageFile(null);
    setImagePreview(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (branch: Branch) => {
    setModalMode("edit");
    setCurrentId(branch.id);
    setForm({
      name: branch.name,
      address: branch.address,
      phone: branch.phone || "",
      delivery_radius: String(branch.delivery_radius),
      opening_hours: branch.opening_hours || "08:00 - 22:00",
      is_active: branch.is_active,
    });
    setLat(branch.lat);
    setLng(branch.lng);
    setImageFile(null);
    setImagePreview(branch.image);
    setIsModalOpen(true);
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.checked });
  };

  const handleLocationSelect = (selectedLat: number, selectedLng: number, displayAddress?: string) => {
    setLat(selectedLat);
    setLng(selectedLng);
    if (displayAddress) {
      setForm((prev) => ({
        ...prev,
        address: displayAddress,
      }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.address.trim()) {
      toast.error("Vui lòng điền đầy đủ tên và địa chỉ chi nhánh");
      return;
    }

    const radiusVal = parseInt(form.delivery_radius);
    if (isNaN(radiusVal) || radiusVal <= 0) {
      toast.error("Bán kính giao hàng phải là số dương hợp lệ");
      return;
    }

    if (form.phone.trim()) {
      const phoneRegex = /^[0-9\s.+]+$/;
      if (!phoneRegex.test(form.phone.trim()) || form.phone.trim().length < 8 || form.phone.trim().length > 15) {
        toast.error("Số điện thoại không hợp lệ! Vui lòng chỉ nhập số, khoảng trắng, dấu chấm hoặc dấu cộng (độ dài 8-15 ký tự).");
        return;
      }
    }

    if (lat === null || lng === null) {
      toast.error("Vui lòng chọn vị trí tọa độ GPS cho chi nhánh trên bản đồ");
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("name", form.name.trim());
      formData.append("address", form.address.trim());
      formData.append("phone", form.phone.trim());
      formData.append("delivery_radius", form.delivery_radius);
      formData.append("opening_hours", form.opening_hours.trim());
      formData.append("is_active", String(form.is_active));
      
      if (lat !== null && lng !== null) {
        formData.append("lat", String(lat));
        formData.append("lng", String(lng));
      }
      if (imageFile) {
        formData.append("image", imageFile);
      }

      let res;
      if (modalMode === "create") {
        res = await fetchApi<{ status: string; message: string }>("/admin/branches/create/", {
          method: "POST",
          body: formData,
        });
        toast.success(res.message || "Tạo chi nhánh thành công!");
      } else {
        res = await fetchApi<{ status: string; message: string }>(`/admin/branches/${currentId}/`, {
          method: "PUT",
          body: formData,
        });
        toast.success(res.message || "Cập nhật chi nhánh thành công!");
      }

      setIsModalOpen(false);
      loadBranches();
    } catch (err: any) {
      toast.error(err.message || "Đã xảy ra lỗi khi lưu chi nhánh");
    } finally {
      setSaving(false);
    }
  };

  const handleOpenDeleteConfirm = (id: number, name: string) => {
    setDeleteConfirmId(id);
    setDeleteConfirmName(name);
  };

  const handleConfirmDelete = async () => {
    if (deleteConfirmId === null) return;
    const id = deleteConfirmId;
    setDeleting(id);
    setDeleteConfirmId(null);
    try {
      await fetchApi(`/admin/branches/${id}/delete/`, { method: "DELETE" });
      toast.success("Xóa chi nhánh thành công!");
      setBranches((prev) => prev.filter((b) => b.id !== id));
    } catch (err: any) {
      toast.error(err.message || "Không thể xóa chi nhánh này");
    } finally {
      setDeleting(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3 animate-fade-in-up">
          <Loader2 className="w-10 h-10 text-green-600 animate-spin" />
          <p className="text-sm text-neutral-500">Đang tải danh sách chi nhánh...</p>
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
          <Button onClick={loadBranches} variant="outline" size="sm" className="mt-2 text-red-700 border-red-300">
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
            <MapPin className="w-6 h-6 text-green-600 animate-bounce-slow" />
            Quản lý chi nhánh
          </h1>
          <p className="text-sm text-neutral-500 mt-1">Cấu hình các chi nhánh phân phối cây cảnh, quản lý GIS vùng phục vụ ({branches.length} chi nhánh)</p>
        </div>
        <Button onClick={handleOpenCreate} className="bg-green-600 hover:bg-green-700 text-white font-medium gap-2 active:scale-95 transition-transform cursor-pointer">
          <Plus className="w-4 h-4" />
          Thêm chi nhánh
        </Button>
      </div>

      {branches.length === 0 ? (
        <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-sm border border-neutral-200/60 dark:border-neutral-800/60 p-12 text-center animate-scale-in">
          <span className="text-5xl block mb-4">🏪</span>
          <p className="text-neutral-500 font-medium">Chưa có chi nhánh nào</p>
          <p className="text-neutral-400 text-sm mt-1">Nhấp vào nút Thêm chi nhánh để tạo mới.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-sm border border-neutral-200/60 dark:border-neutral-800/60 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-neutral-50 dark:bg-neutral-950 text-neutral-500 border-b border-neutral-200/60 dark:border-neutral-800/60">
                <tr>
                  <th className="text-left p-4 font-medium w-16">ID</th>
                  <th className="text-left p-4 font-medium">Chi nhánh</th>
                  <th className="text-left p-4 font-medium hidden md:table-cell">Liên hệ</th>
                  <th className="text-left p-4 font-medium hidden sm:table-cell">Bán kính giao hàng</th>
                  <th className="text-left p-4 font-medium hidden lg:table-cell">Tọa độ GIS</th>
                  <th className="text-center p-4 font-medium w-24">Trạng thái</th>
                  <th className="text-center p-4 font-medium w-32">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60">
                {branches.map((b, i) => (
                  <tr
                    key={b.id}
                    className="hover:bg-green-50/20 dark:hover:bg-neutral-800/20 transition-colors animate-fade-in"
                    style={{ animationDelay: `${i * 0.02}s` }}
                  >
                    <td className="p-4 text-neutral-400">#{b.id}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {b.image ? (
                          <img
                            src={b.image}
                            alt={b.name}
                            className="w-12 h-12 object-cover rounded-lg border border-neutral-200/50 shadow-sm shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-neutral-100 dark:bg-neutral-800 rounded-lg flex items-center justify-center text-neutral-400 border border-neutral-200/50 shrink-0">
                            <MapPin className="w-6 h-6" />
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-neutral-800 dark:text-neutral-100">{b.name}</p>
                          <p className="text-neutral-500 text-xs max-w-xs truncate">{b.address}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 hidden md:table-cell text-neutral-600 dark:text-neutral-400">
                      {b.phone && <p className="flex items-center gap-1"><Phone className="w-3 h-3 text-green-600" /> {b.phone}</p>}
                      {b.opening_hours && <p className="flex items-center gap-1 text-[11px]"><Clock className="w-3 h-3 text-neutral-400" /> {b.opening_hours}</p>}
                    </td>
                    <td className="p-4 hidden sm:table-cell text-neutral-600 dark:text-neutral-400">
                      {(b.delivery_radius / 1000).toFixed(1)} km
                    </td>
                    <td className="p-4 hidden lg:table-cell font-mono text-xs text-neutral-500">
                      {b.lat && b.lng ? `${b.lat.toFixed(5)}, ${b.lng.toFixed(5)}` : <span className="italic text-neutral-300">Chưa xác định</span>}
                    </td>
                    <td className="p-4 text-center">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                        b.is_active 
                          ? "bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400" 
                          : "bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400"
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${b.is_active ? "bg-green-600 animate-pulse" : "bg-neutral-400"}`} />
                        {b.is_active ? "Hoạt động" : "Tạm dừng"}
                      </span>
                    </td>
                    <td className="p-4 text-center space-x-1 whitespace-nowrap">
                      <button
                        onClick={() => handleOpenEdit(b)}
                        className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:hover:bg-blue-950/30 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        Sửa
                      </button>
                      <button
                        onClick={() => handleOpenDeleteConfirm(b.id, b.name)}
                        disabled={deleting === b.id}
                        className="inline-flex items-center gap-1 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 px-2.5 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        {deleting === b.id ? (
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

      {/* Beautiful dialog modal for branch details and GPS picker */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 w-full max-w-lg rounded-2xl shadow-xl overflow-hidden animate-scale-in max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-neutral-100 dark:border-neutral-800 shrink-0">
              <h3 className="font-bold text-lg text-neutral-900 dark:text-neutral-50 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-green-600" />
                {modalMode === "create" ? "Thêm chi nhánh mới" : "Chỉnh sửa chi nhánh"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-neutral-600 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body (Scrollable) */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Tên chi nhánh *
                  </label>
                  <Input
                    name="name"
                    value={form.name}
                    onChange={handleTextChange}
                    required
                    placeholder="Greenshop Quận 1"
                    className="w-full text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Số điện thoại
                  </label>
                  <Input
                    name="phone"
                    value={form.phone}
                    onChange={handleTextChange}
                    placeholder="028.1234.5678"
                    className="w-full text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                  Địa chỉ chi nhánh *
                </label>
                <Input
                  name="address"
                  value={form.address}
                  onChange={handleTextChange}
                  required
                  placeholder="123 Nguyễn Huệ, Quận 1, TP. HCM"
                  className="w-full text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Bán kính giao hàng (mét)
                  </label>
                  <Input
                    type="number"
                    name="delivery_radius"
                    value={form.delivery_radius}
                    onChange={handleTextChange}
                    placeholder="5000"
                    className="w-full text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Giờ hoạt động
                  </label>
                  <Input
                    name="opening_hours"
                    value={form.opening_hours}
                    onChange={handleTextChange}
                    placeholder="08:00 - 22:00"
                    className="w-full text-sm"
                  />
                </div>
              </div>

              {/* Map coordinate picker */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1 flex justify-between items-center">
                  <span>📍 Bản đồ tọa độ GPS chi nhánh</span>
                  {lat && lng && (
                    <span className="text-[10px] text-green-600 font-bold">
                      Đã chọn: {lat.toFixed(5)}, {lng.toFixed(5)}
                    </span>
                  )}
                </label>
                
                <BranchMapPicker
                  onLocationSelect={handleLocationSelect}
                  selectedLat={lat}
                  selectedLng={lng}
                />

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-neutral-400 mb-0.5">Vĩ độ (Latitude)</label>
                    <input
                      type="number"
                      step="0.000001"
                      value={lat || ""}
                      onChange={(e) => setLat(e.target.value ? parseFloat(e.target.value) : null)}
                      placeholder="Chưa chọn"
                      className="w-full text-xs rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 px-2.5 py-1.5 text-neutral-800 dark:text-neutral-200"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-neutral-400 mb-0.5">Kinh độ (Longitude)</label>
                    <input
                      type="number"
                      step="0.000001"
                      value={lng || ""}
                      onChange={(e) => setLng(e.target.value ? parseFloat(e.target.value) : null)}
                      placeholder="Chưa chọn"
                      className="w-full text-xs rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 px-2.5 py-1.5 text-neutral-800 dark:text-neutral-200"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                {/* Image upload */}
                <div>
                  <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1 flex items-center gap-1">
                    <ImageIcon className="w-3.5 h-3.5 text-green-600" />
                    Ảnh cửa hàng
                  </label>
                  <div className="flex items-center gap-3">
                    {imagePreview ? (
                      <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-neutral-200 shrink-0">
                        <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => {
                            setImageFile(null);
                            setImagePreview(null);
                          }}
                          className="absolute top-0.5 right-0.5 p-0.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="w-12 h-12 bg-neutral-50 dark:bg-neutral-950 rounded-lg flex items-center justify-center border border-dashed border-neutral-300 text-neutral-400 shrink-0">
                        <ImageIcon className="w-5 h-5" />
                      </div>
                    )}
                    <label className="flex-1 flex flex-col items-center justify-center py-2 bg-white dark:bg-neutral-950 text-green-600 border border-green-200 dark:border-neutral-800 rounded-lg cursor-pointer hover:bg-green-50/50 text-[10px] font-bold uppercase text-center">
                      <span>Chọn ảnh</span>
                      <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                    </label>
                  </div>
                </div>

                {/* Is Active */}
                <div className="flex items-center gap-2 pt-4">
                  <input
                    type="checkbox"
                    id="is_active"
                    name="is_active"
                    checked={form.is_active}
                    onChange={handleCheckboxChange}
                    className="w-4 h-4 text-green-600 border-neutral-300 rounded focus:ring-green-500"
                  />
                  <label htmlFor="is_active" className="text-xs font-bold text-neutral-700 dark:text-neutral-300 cursor-pointer select-none">
                    Kích hoạt hoạt động chi nhánh
                  </label>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="pt-4 flex justify-end gap-2 border-t border-neutral-100 dark:border-neutral-800 -mx-5 -mb-5 p-5 bg-neutral-50 dark:bg-neutral-950/50 shrink-0">
                <Button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  variant="outline"
                  className="cursor-pointer text-xs"
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-green-600 hover:bg-green-700 text-white font-medium min-w-[100px] cursor-pointer text-xs"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Lưu lại"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Popup Dialog */}
      {deleteConfirmId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 w-full max-w-sm rounded-2xl shadow-xl overflow-hidden animate-scale-in p-6 space-y-4">
            <div className="flex items-center gap-3 text-red-600 dark:text-red-500">
              <div className="w-10 h-10 rounded-full bg-red-50 dark:bg-red-950/30 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-neutral-900 dark:text-neutral-50">Xác nhận xóa chi nhánh</h3>
                <p className="text-xs text-neutral-500 mt-0.5">Hành động này không thể hoàn tác.</p>
              </div>
            </div>
            
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Bạn có chắc chắn muốn xóa chi nhánh <strong className="text-neutral-900 dark:text-neutral-50">"{deleteConfirmName}"</strong> khỏi hệ thống? Việc này có thể ảnh hưởng đến tồn kho liên kết.
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                variant="outline"
                className="cursor-pointer text-xs"
              >
                Hủy bỏ
              </Button>
              <Button
                type="button"
                onClick={handleConfirmDelete}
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
