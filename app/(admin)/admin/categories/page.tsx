"use client";

import { useState, useEffect, useCallback } from "react";
import { fetchApi } from "@/shared/lib/api";
import { FolderOpen, Plus, Trash2, Edit, Loader2, X, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/atoms/button";
import { Input } from "@/shared/components/atoms/input";

interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string | null;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [currentId, setCurrentId] = useState<number | null>(null);
  
  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [deleteConfirmName, setDeleteConfirmName] = useState("");

  const loadCategories = useCallback(() => {
    setLoading(true);
    fetchApi<{ status: string; data: Category[] }>("/admin/categories/")
      .then((res) => {
        if (res.status === "success") {
          setCategories(res.data);
        }
      })
      .catch((e) => setError(e.message || "Không thể tải danh sách danh mục"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleOpenCreate = () => {
    setModalMode("create");
    setCurrentId(null);
    setForm({ name: "", slug: "", description: "" });
    setImageFile(null);
    setImagePreview(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cat: Category) => {
    setModalMode("edit");
    setCurrentId(cat.id);
    setForm({
      name: cat.name,
      slug: cat.slug || "",
      description: cat.description || "",
    });
    setImageFile(null);
    setImagePreview(cat.image); // Set initial preview to existing URL if any
    setIsModalOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Vui lòng nhập tên danh mục");
      return;
    }

    if (form.slug.trim()) {
      const slugRegex = /^[a-z0-9-]+$/;
      if (!slugRegex.test(form.slug.trim())) {
        toast.error("Slug không hợp lệ! Chỉ cho phép chữ thường không dấu, số và ký tự gạch ngang (-).");
        return;
      }
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("name", form.name.trim());
      if (form.slug.trim()) {
        formData.append("slug", form.slug.trim());
      }
      formData.append("description", form.description.trim());
      if (imageFile) {
        formData.append("image", imageFile);
      }

      let res;
      if (modalMode === "create") {
        res = await fetchApi<{ status: string; message: string }>("/admin/categories/create/", {
          method: "POST",
          body: formData,
        });
        toast.success(res.message || "Tạo danh mục thành công!");
      } else {
        res = await fetchApi<{ status: string; message: string }>(`/admin/categories/${currentId}/`, {
          method: "PUT",
          body: formData,
        });
        toast.success(res.message || "Cập nhật danh mục thành công!");
      }

      setIsModalOpen(false);
      loadCategories();
    } catch (err: any) {
      toast.error(err.message || "Đã xảy ra lỗi khi lưu danh mục");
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
      await fetchApi(`/admin/categories/${id}/delete/`, { method: "DELETE" });
      toast.success("Xóa danh mục thành công!");
      setCategories((prev) => prev.filter((c) => c.id !== id));
    } catch (err: any) {
      toast.error(err.message || "Không thể xóa danh mục này (có thể có sản phẩm thuộc danh mục này)");
    } finally {
      setDeleting(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3 animate-fade-in-up">
          <Loader2 className="w-10 h-10 text-green-600 animate-spin" />
          <p className="text-sm text-neutral-500">Đang tải danh sách danh mục...</p>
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
          <Button onClick={loadCategories} variant="outline" size="sm" className="mt-2 text-red-700 border-red-300">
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
            <FolderOpen className="w-6 h-6 text-green-600" />
            Quản lý danh mục
          </h1>
          <p className="text-sm text-neutral-500 mt-1">Quản lý các loại cây cảnh & vật tư trong hệ thống ({categories.length} danh mục)</p>
        </div>
        <Button onClick={handleOpenCreate} className="bg-green-600 hover:bg-green-700 text-white font-medium gap-2 active:scale-95 transition-transform cursor-pointer">
          <Plus className="w-4 h-4" />
          Thêm danh mục
        </Button>
      </div>

      {categories.length === 0 ? (
        <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-sm border border-neutral-200/60 dark:border-neutral-800/60 p-12 text-center animate-scale-in">
          <span className="text-5xl block mb-4">📂</span>
          <p className="text-neutral-500 font-medium">Chưa có danh mục nào</p>
          <p className="text-neutral-400 text-sm mt-1">Nhấp vào nút Thêm danh mục để tạo mới.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-sm border border-neutral-200/60 dark:border-neutral-800/60 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-neutral-50 dark:bg-neutral-950 text-neutral-500 border-b border-neutral-200/60 dark:border-neutral-800/60">
                <tr>
                  <th className="text-left p-4 font-medium w-16">ID</th>
                  <th className="text-left p-4 font-medium w-24">Hình ảnh</th>
                  <th className="text-left p-4 font-medium">Tên danh mục</th>
                  <th className="text-left p-4 font-medium hidden md:table-cell">Slug</th>
                  <th className="text-left p-4 font-medium hidden sm:table-cell">Mô tả</th>
                  <th className="text-center p-4 font-medium w-32">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60">
                {categories.map((cat, i) => (
                  <tr
                    key={cat.id}
                    className="hover:bg-green-50/20 dark:hover:bg-neutral-800/20 transition-colors animate-fade-in"
                    style={{ animationDelay: `${i * 0.02}s` }}
                  >
                    <td className="p-4 text-neutral-400">#{cat.id}</td>
                    <td className="p-4">
                      {cat.image ? (
                        <img
                          src={cat.image}
                          alt={cat.name}
                          className="w-10 h-10 object-cover rounded-lg shadow-sm border border-neutral-200/50"
                        />
                      ) : (
                        <div className="w-10 h-10 bg-neutral-100 dark:bg-neutral-800 rounded-lg flex items-center justify-center text-neutral-400 border border-neutral-200/50">
                          <FolderOpen className="w-5 h-5" />
                        </div>
                      )}
                    </td>
                    <td className="p-4 font-bold text-neutral-800 dark:text-neutral-100">
                      {cat.name}
                    </td>
                    <td className="p-4 text-neutral-500 dark:text-neutral-400 font-mono text-xs hidden md:table-cell">
                      {cat.slug}
                    </td>
                    <td className="p-4 text-neutral-500 dark:text-neutral-400 max-w-xs truncate hidden sm:table-cell">
                      {cat.description || <span className="italic text-neutral-300">Không có mô tả</span>}
                    </td>
                    <td className="p-4 text-center space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => handleOpenEdit(cat)}
                        className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:hover:bg-blue-950/30 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        Sửa
                      </button>
                      <button
                        onClick={() => handleOpenDeleteConfirm(cat.id, cat.name)}
                        disabled={deleting === cat.id}
                        className="inline-flex items-center gap-1 text-red-500 hover:text-red-750 hover:bg-red-50 dark:hover:bg-red-950/30 px-2.5 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        {deleting === cat.id ? (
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

      {/* Beautiful Dialog Modal for Add/Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-scale-in">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-neutral-100 dark:border-neutral-800">
              <h3 className="font-bold text-lg text-neutral-900 dark:text-neutral-50 flex items-center gap-2">
                <FolderOpen className="w-5 h-5 text-green-600" />
                {modalMode === "create" ? "Thêm danh mục mới" : "Chỉnh sửa danh mục"}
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
              <div>
                <label className="block text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Tên danh mục <span className="text-red-500">*</span>
                </label>
                <Input
                  name="name"
                  value={form.name}
                  onChange={handleTextChange}
                  required
                  placeholder="Ví dụ: Cây phong thủy, Chậu trồng cây"
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5 flex items-center gap-1.5">
                  Slug (Link thân thiện) <span className="text-neutral-400 text-xs font-normal">(Tùy chọn)</span>
                </label>
                <Input
                  name="slug"
                  value={form.slug}
                  onChange={handleTextChange}
                  placeholder="Ví dụ: cay-phong-thuy"
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Mô tả
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleTextChange}
                  placeholder="Nhập mô tả ngắn về danh mục này..."
                  rows={3}
                  className="w-full rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 px-3 py-2 text-sm text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-green-500/20"
                />
              </div>

              {/* Image Uploader */}
              <div>
                <label className="block text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5 flex items-center gap-1">
                  <ImageIcon className="w-4 h-4 text-green-600" />
                  Ảnh đại diện danh mục
                </label>
                
                <div className="flex items-center gap-4">
                  {imagePreview ? (
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-neutral-200 shadow-sm shrink-0">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => {
                          setImageFile(null);
                          setImagePreview(null);
                        }}
                        className="absolute top-0.5 right-0.5 p-0.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-16 h-16 bg-neutral-50 dark:bg-neutral-950 rounded-xl flex items-center justify-center border border-dashed border-neutral-300 text-neutral-400 shrink-0">
                      <ImageIcon className="w-6 h-6" />
                    </div>
                  )}

                  <label className="flex-1 flex flex-col items-center justify-center px-4 py-3 bg-white dark:bg-neutral-950 text-green-600 border border-green-200 dark:border-neutral-800 rounded-lg shadow-sm tracking-wide uppercase border cursor-pointer hover:bg-green-50/50 dark:hover:bg-neutral-800/30 transition-colors text-xs font-bold text-center">
                    <span>Chọn tệp ảnh</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                  </label>
                </div>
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

      {/* Delete Confirmation Popup Dialog */}
      {deleteConfirmId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 w-full max-w-sm rounded-2xl shadow-xl overflow-hidden animate-scale-in p-6 space-y-4">
            <div className="flex items-center gap-3 text-red-600 dark:text-red-500">
              <div className="w-10 h-10 rounded-full bg-red-50 dark:bg-red-950/30 flex items-center justify-center shrink-0">
                <FolderOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-neutral-900 dark:text-neutral-50">Xác nhận xóa danh mục</h3>
                <p className="text-xs text-neutral-500 mt-0.5">Hành động này không thể hoàn tác.</p>
              </div>
            </div>
            
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Bạn có chắc chắn muốn xóa danh mục <strong className="text-neutral-900 dark:text-neutral-50">"{deleteConfirmName}"</strong> khỏi hệ thống?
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
