'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { fetchApi } from '@/shared/lib/api';
import dynamic from 'next/dynamic';

const PlantMapPicker = dynamic(() => import('./PlantMapPicker'), {
  ssr: false,
  loading: () => (
    <div className="h-[200px] w-full rounded-xl bg-neutral-50 dark:bg-neutral-900/40 flex items-center justify-center border border-dashed border-neutral-300 dark:border-neutral-800">
      <p className="text-neutral-500 text-xs">Đang tải bản đồ...</p>
    </div>
  ),
});
import {
  Leaf,
  Trash2,
  Edit,
  Plus,
  Loader2,
  X,
  Image as ImageIcon,
  Search,
  Thermometer,
  Droplets,
  Grid,
  FileText,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/shared/components/atoms/button';
import { Input } from '@/shared/components/atoms/input';

interface Plant {
  id: number;
  name: string;
  price: string;
  description: string;
  image: string | null;
  is_available: boolean;
  min_temp: number;
  max_temp: number;
  min_ph: number;
  max_ph: number;
  max_clay: number;
  min_humidity: number;
  max_humidity: number;
  category: number | null;
  category_name: string;
}

interface Category {
  id: number;
  name: string;
}

export default function AdminProductsPage() {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [currentId, setCurrentId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'basic' | 'env'>('basic');

  // Form states
  const [form, setForm] = useState({
    name: '',
    price: '',
    description: '',
    is_available: true,
    category: '',
    min_temp: '20',
    max_temp: '35',
    min_ph: '5.5',
    max_ph: '7.5',
    max_clay: '60',
    min_humidity: '40',
    max_humidity: '100',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [deleteConfirmName, setDeleteConfirmName] = useState("");

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [plantsRes, categoriesRes] = await Promise.all([
        fetchApi<{ status: string; data: Plant[] }>('/admin/plants/'),
        fetchApi<{ status: string; data: Category[] }>('/admin/categories/'),
      ]);

      if (plantsRes.status === 'success') setPlants(plantsRes.data);
      if (categoriesRes.status === 'success') setCategories(categoriesRes.data);
    } catch (e: any) {
      setError(e.message || 'Không thể tải danh sách sản phẩm');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleOpenCreate = () => {
    setModalMode('create');
    setCurrentId(null);
    setActiveTab('basic');
    setForm({
      name: '',
      price: '',
      description: '',
      is_available: true,
      category: categories[0]?.id ? String(categories[0].id) : '',
      min_temp: '20',
      max_temp: '35',
      min_ph: '5.5',
      max_ph: '7.5',
      max_clay: '60',
      min_humidity: '40',
      max_humidity: '100',
    });
    setImageFile(null);
    setImagePreview(null);
    setLat(null);
    setLng(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (plant: Plant) => {
    setModalMode('edit');
    setCurrentId(plant.id);
    setActiveTab('basic');
    setForm({
      name: plant.name,
      price: String(Math.round(Number(plant.price))),
      description: plant.description || '',
      is_available: plant.is_available,
      category: plant.category ? String(plant.category) : '',
      min_temp: String(plant.min_temp),
      max_temp: String(plant.max_temp),
      min_ph: String(plant.min_ph),
      max_ph: String(plant.max_ph),
      max_clay: String(plant.max_clay),
      min_humidity: String(plant.min_humidity),
      max_humidity: String(plant.max_humidity),
    });
    setImageFile(null);
    setImagePreview(plant.image);
    setLat(plant.lat || null);
    setLng(plant.lng || null);
    setIsModalOpen(true);
  };

  const handleTextChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.checked }));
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
    if (!form.name.trim() || !form.price) {
      toast.error("Vui lòng nhập tên và giá sản phẩm");
      return;
    }

    const priceVal = parseFloat(form.price);
    if (isNaN(priceVal) || priceVal <= 0) {
      toast.error("Giá sản phẩm phải lớn hơn 0");
      return;
    }

    const minPhVal = parseFloat(form.min_ph);
    const maxPhVal = parseFloat(form.max_ph);
    if (isNaN(minPhVal) || minPhVal < 0 || minPhVal > 14 || isNaN(maxPhVal) || maxPhVal < 0 || maxPhVal > 14) {
      toast.error("Độ pH đất phải nằm trong khoảng từ 0 đến 14");
      return;
    }
    if (minPhVal > maxPhVal) {
      toast.error("pH tối thiểu không được lớn hơn pH tối đa");
      return;
    }

    const minTempVal = parseFloat(form.min_temp);
    const maxTempVal = parseFloat(form.max_temp);
    if (isNaN(minTempVal) || isNaN(maxTempVal)) {
      toast.error("Nhiệt độ sinh trưởng phải là số hợp lệ");
      return;
    }
    if (minTempVal > maxTempVal) {
      toast.error("Nhiệt độ tối thiểu không được lớn hơn nhiệt độ tối đa");
      return;
    }

    const minHumVal = parseFloat(form.min_humidity);
    const maxHumVal = parseFloat(form.max_humidity);
    if (isNaN(minHumVal) || minHumVal < 0 || minHumVal > 100 || isNaN(maxHumVal) || maxHumVal < 0 || maxHumVal > 100) {
      toast.error("Độ ẩm phải nằm trong khoảng từ 0% đến 100%");
      return;
    }
    if (minHumVal > maxHumVal) {
      toast.error("Độ ẩm tối thiểu không được lớn hơn độ ẩm tối đa");
      return;
    }

    const maxClayVal = parseFloat(form.max_clay);
    if (isNaN(maxClayVal) || maxClayVal < 0 || maxClayVal > 100) {
      toast.error("Tỷ lệ đất sét tối đa phải nằm trong khoảng từ 0% đến 100%");
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', form.name.trim());
      formData.append('price', String(priceVal));
      formData.append('description', form.description.trim());
      formData.append('is_available', String(form.is_available));
      if (form.category) {
        formData.append('category', form.category);
      }
      formData.append('min_temp', form.min_temp);
      formData.append('max_temp', form.max_temp);
      formData.append('min_ph', form.min_ph);
      formData.append('max_ph', form.max_ph);
      formData.append('max_clay', form.max_clay);
      formData.append('min_humidity', form.min_humidity);
      formData.append('max_humidity', form.max_humidity);

      if (lat !== null && lng !== null) {
        formData.append('lat', String(lat));
        formData.append('lng', String(lng));
      }

      if (imageFile) {
        formData.append('image', imageFile);
      }

      let res;
      if (modalMode === 'create') {
        res = await fetchApi<{ status: string; message: string }>(
          '/admin/plants/create/',
          {
            method: 'POST',
            body: formData,
          }
        );
        toast.success(res.message || 'Tạo cây cảnh thành công!');
      } else {
        res = await fetchApi<{ status: string; message: string }>(
          `/admin/plants/${currentId}/`,
          {
            method: 'PATCH',
            body: formData,
          }
        );
        toast.success(res.message || 'Cập nhật sản phẩm thành công!');
      }

      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'Đã xảy ra lỗi khi lưu sản phẩm');
    } finally {
      setSaving(false);
    }
  };

  const handleOpenDeleteConfirm = (plantId: number, plantName: string) => {
    setDeleteConfirmId(plantId);
    setDeleteConfirmName(plantName);
  };

  const handleConfirmDelete = async () => {
    if (deleteConfirmId === null) return;
    const plantId = deleteConfirmId;
    setDeleting(plantId);
    setDeleteConfirmId(null);
    try {
      await fetchApi(`/admin/plants/${plantId}/delete/`, { method: "DELETE" });
      toast.success("Xóa sản phẩm thành công!");
      setPlants((prev) => prev.filter((p) => p.id !== plantId));
    } catch (e: any) {
      toast.error(e.message || "Không thể xóa sản phẩm");
    } finally {
      setDeleting(null);
    }
  };

  const filteredPlants = useMemo(() => {
    return plants.filter((p) => {
      const matchesSearch = p.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesCategory =
        selectedCategoryFilter === '' ||
        String(p.category) === selectedCategoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [plants, searchQuery, selectedCategoryFilter]);

  const VND = (n: string) => Number(n).toLocaleString('vi-VN') + ' đ';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3 animate-fade-in-up">
          <Loader2 className="w-10 h-10 text-green-600 animate-spin" />
          <p className="text-sm text-neutral-500">
            Đang tải danh sách sản phẩm...
          </p>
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
          <Button
            onClick={loadData}
            variant="outline"
            size="sm"
            className="mt-2 text-red-700 border-red-300"
          >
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
            <Leaf className="w-6 h-6 text-green-600" />
            Quản lý sản phẩm (Cây cảnh)
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Quản lý thông tin cây cảnh, giá bán, và các điều kiện môi trường GIS
            thích hợp ({filteredPlants.length} cây cảnh)
          </p>
        </div>
        <Button
          onClick={handleOpenCreate}
          className="bg-green-600 hover:bg-green-700 text-white font-medium gap-2 active:scale-95 transition-transform cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Thêm cây cảnh
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white dark:bg-neutral-900 p-4 rounded-xl border border-neutral-200/60 dark:border-neutral-800/60 shadow-sm">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo tên cây cảnh..."
            className="pl-9 w-full text-sm"
          />
        </div>
        <div>
          <select
            value={selectedCategoryFilter}
            onChange={(e) => setSelectedCategoryFilter(e.target.value)}
            className="w-full h-[38px] rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 px-3 py-2 text-sm text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-green-500/20"
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Product List Table */}
      {filteredPlants.length === 0 ? (
        <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-sm border border-neutral-200/60 dark:border-neutral-800/60 p-12 text-center animate-scale-in">
          <span className="text-5xl block mb-4">🌱</span>
          <p className="text-neutral-500 font-medium">
            Chưa có cây cảnh nào phù hợp
          </p>
          <p className="text-neutral-400 text-sm mt-1">
            Nhấp vào nút Thêm cây cảnh để tạo mới.
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-sm border border-neutral-200/60 dark:border-neutral-800/60 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-neutral-50 dark:bg-neutral-950 text-neutral-500 border-b border-neutral-200/60 dark:border-neutral-800/60">
                <tr>
                  <th className="text-left p-4 font-medium w-16">ID</th>
                  <th className="text-left p-4 font-medium">Hình ảnh</th>
                  <th className="text-left p-4 font-medium">Tên cây cảnh</th>
                  <th className="text-left p-4 font-medium hidden sm:table-cell">
                    Danh mục
                  </th>
                  <th className="text-right p-4 font-medium w-36">Giá bán</th>
                  <th className="text-center p-4 font-medium w-24">
                    Trạng thái
                  </th>
                  <th className="text-center p-4 font-medium w-32">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60">
                {filteredPlants.map((plant, i) => (
                  <tr
                    key={plant.id}
                    className="hover:bg-green-50/20 dark:hover:bg-neutral-800/20 transition-colors animate-fade-in"
                    style={{ animationDelay: `${i * 0.02}s` }}
                  >
                    <td className="p-4 text-neutral-400">#{plant.id}</td>
                    <td className="p-4">
                      {plant.image ? (
                        <img
                          src={plant.image}
                          alt={plant.name}
                          className="w-12 h-12 object-cover rounded-lg border border-neutral-200/50 shadow-sm shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-neutral-100 dark:bg-neutral-800 rounded-lg flex items-center justify-center text-neutral-400 border border-neutral-200/50 shrink-0">
                          <Leaf className="w-5 h-5" />
                        </div>
                      )}
                    </td>
                    <td className="p-4">
                      <p className="font-bold text-neutral-800 dark:text-neutral-100">
                        {plant.name}
                      </p>
                      <p className="text-neutral-400 text-xs mt-0.5 hidden md:block max-w-xs truncate">
                        {plant.description || (
                          <span className="italic">Không có mô tả</span>
                        )}
                      </p>
                    </td>
                    <td className="p-4 hidden sm:table-cell text-neutral-600 dark:text-neutral-400 font-medium">
                      {plant.category_name || (
                        <span className="italic text-neutral-300">
                          Chưa gán
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right font-mono font-bold text-green-700 dark:text-green-500">
                      {VND(plant.price)}
                    </td>
                    <td className="p-4 text-center">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          plant.is_available
                            ? 'bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400'
                            : 'bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400'
                        }`}
                      >
                        {plant.is_available ? 'Đang bán' : 'Ngừng bán'}
                      </span>
                    </td>
                    <td className="p-4 text-center space-x-1 whitespace-nowrap">
                      <button
                        onClick={() => handleOpenEdit(plant)}
                        className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:hover:bg-blue-950/30 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        Sửa
                      </button>
                      <button
                        onClick={() => handleOpenDeleteConfirm(plant.id, plant.name)}
                        disabled={deleting === plant.id}
                        className="inline-flex items-center gap-1 text-red-500 hover:text-red-705 hover:bg-red-50 dark:hover:bg-red-950/30 px-2.5 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        {deleting === plant.id ? (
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
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 w-full max-w-lg rounded-2xl shadow-xl overflow-hidden animate-scale-in max-h-[92vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-neutral-100 dark:border-neutral-800 shrink-0">
              <h3 className="font-bold text-lg text-neutral-900 dark:text-neutral-50 flex items-center gap-2">
                <Leaf className="w-5 h-5 text-green-600" />
                {modalMode === 'create'
                  ? 'Thêm cây cảnh mới'
                  : 'Chỉnh sửa cây cảnh'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-neutral-600 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex border-b border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950/30 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('basic')}
                className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === 'basic'
                    ? 'border-green-600 text-green-700 dark:text-green-400'
                    : 'border-transparent text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100/50'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                Thông tin cơ bản
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('env')}
                className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === 'env'
                    ? 'border-green-600 text-green-700 dark:text-green-400'
                    : 'border-transparent text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100/50'
                }`}
              >
                <Thermometer className="w-3.5 h-3.5" />
                Thông số sinh thái GIS
              </button>
            </div>

            {/* Modal Body (Form) */}
            <form
              onSubmit={handleSubmit}
              className="flex-1 overflow-y-auto p-5 space-y-4"
            >
              {activeTab === 'basic' ? (
                <div className="space-y-4 animate-fade-in">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                        Tên sản phẩm (Cây cảnh) *
                      </label>
                      <Input
                        name="name"
                        value={form.name}
                        onChange={handleTextChange}
                        required
                        placeholder="Ví dụ: Cây Kim Tiền"
                        className="w-full text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                        Giá bán (đ) *
                      </label>
                      <Input
                        type="number"
                        name="price"
                        value={form.price}
                        onChange={handleTextChange}
                        required
                        min="1"
                        placeholder="Ví dụ: 150000"
                        className="w-full text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                        Danh mục cây *
                      </label>
                      <select
                        name="category"
                        value={form.category}
                        onChange={handleTextChange}
                        required
                        className="w-full rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 px-3 py-2 text-sm text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-green-500/20"
                      >
                        <option value="">Chọn danh mục</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-2 pt-4">
                      <input
                        type="checkbox"
                        id="is_available"
                        name="is_available"
                        checked={form.is_available}
                        onChange={handleCheckboxChange}
                        className="w-4 h-4 text-green-600 border-neutral-300 rounded focus:ring-green-500 cursor-pointer"
                      />
                      <label
                        htmlFor="is_available"
                        className="text-xs font-bold text-neutral-700 dark:text-neutral-300 cursor-pointer select-none"
                      >
                        Có sẵn để bán trên cửa hàng
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                      Mô tả sản phẩm
                    </label>
                    <textarea
                      name="description"
                      value={form.description}
                      onChange={handleTextChange}
                      placeholder="Nhập thông tin giới thiệu, hướng dẫn chăm sóc..."
                      rows={4}
                      className="w-full rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 px-3 py-2 text-sm text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-green-500/20 font-sans"
                    />
                  </div>

                  {/* Image upload */}
                  <div>
                    <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1.5 flex items-center gap-1">
                      <ImageIcon className="w-3.5 h-3.5 text-green-600" />
                      Ảnh đại diện cây cảnh
                    </label>
                    <div className="flex items-center gap-4">
                      {imagePreview ? (
                        <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-neutral-200 shadow-sm shrink-0">
                          <img
                            src={imagePreview}
                            alt="Preview"
                            className="w-full h-full object-cover"
                          />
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
                      <label className="flex-1 flex flex-col items-center justify-center px-4 py-3 bg-white dark:bg-neutral-950 text-green-600 border border-green-200 dark:border-neutral-800 rounded-lg shadow-sm cursor-pointer hover:bg-green-50/50 text-xs font-bold uppercase text-center">
                        <span>Chọn tệp ảnh chính</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleFileChange}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 animate-fade-in">
                  <div className="bg-green-50/50 dark:bg-green-950/10 p-3 rounded-xl border border-green-200/40 text-neutral-600 dark:text-neutral-400 text-xs flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                    <span>
                      Các thông số này được sử dụng bởi hệ thống GIS để tính
                      toán mức độ thích hợp của đất đai và khí hậu khi khách
                      hàng nhấp chọn vị trí trồng trên bản đồ.
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1 flex items-center gap-1">
                        <Thermometer className="w-3.5 h-3.5 text-orange-500" />
                        Nhiệt độ Min (°C)
                      </label>
                      <Input
                        type="number"
                        step="0.1"
                        name="min_temp"
                        value={form.min_temp}
                        onChange={handleTextChange}
                        required
                        className="w-full text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1 flex items-center gap-1">
                        <Thermometer className="w-3.5 h-3.5 text-red-500" />
                        Nhiệt độ Max (°C)
                      </label>
                      <Input
                        type="number"
                        step="0.1"
                        name="max_temp"
                        value={form.max_temp}
                        onChange={handleTextChange}
                        required
                        className="w-full text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                        Độ pH đất tối thiểu
                      </label>
                      <Input
                        type="number"
                        step="0.1"
                        min="0"
                        max="14"
                        name="min_ph"
                        value={form.min_ph}
                        onChange={handleTextChange}
                        required
                        className="w-full text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                        Độ pH đất tối đa
                      </label>
                      <Input
                        type="number"
                        step="0.1"
                        min="0"
                        max="14"
                        name="max_ph"
                        value={form.max_ph}
                        onChange={handleTextChange}
                        required
                        className="w-full text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1 flex items-center gap-1">
                        <Droplets className="w-3.5 h-3.5 text-blue-500" />
                        Độ ẩm Min (%)
                      </label>
                      <Input
                        type="number"
                        step="1"
                        min="0"
                        max="100"
                        name="min_humidity"
                        value={form.min_humidity}
                        onChange={handleTextChange}
                        required
                        className="w-full text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1 flex items-center gap-1">
                        <Droplets className="w-3.5 h-3.5 text-blue-600" />
                        Độ ẩm Max (%)
                      </label>
                      <Input
                        type="number"
                        step="1"
                        min="0"
                        max="100"
                        name="max_humidity"
                        value={form.max_humidity}
                        onChange={handleTextChange}
                        required
                        className="w-full text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                      Tỷ lệ Sét tối đa (%) (Phù hợp cấu trúc đất)
                    </label>
                    <Input
                      type="number"
                      step="0.1"
                      min="0"
                      max="100"
                      name="max_clay"
                      value={form.max_clay}
                      onChange={handleTextChange}
                      required
                      className="w-full text-sm"
                    />
                  </div>

                  {/* Bản đồ tọa độ vườn ươm */}
                  <div className="space-y-2 border-t border-neutral-100 dark:border-neutral-800 pt-3">
                    <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1 flex justify-between items-center">
                      <span>📍 Tọa độ GPS vườn ươm của cây</span>
                      {lat && lng && (
                        <span className="text-[10px] text-green-600 font-bold">
                          Đã chọn: {lat.toFixed(5)}, {lng.toFixed(5)}
                        </span>
                      )}
                    </label>
                    <PlantMapPicker
                      onLocationSelect={(selectedLat, selectedLng) => {
                        setLat(selectedLat);
                        setLng(selectedLng);
                      }}
                      selectedLat={lat}
                      selectedLng={lng}
                    />
                  </div>
                </div>
              )}

              {/* Modal Actions */}
              <div className="pt-4 flex justify-end gap-2 border-t border-neutral-100 dark:border-neutral-800 -mx-5 -mb-5 p-5 bg-neutral-50 dark:bg-neutral-950/50 shrink-0">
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
                  {saving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    'Lưu lại'
                  )}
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
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-neutral-900 dark:text-neutral-50">Xác nhận xóa cây cảnh</h3>
                <p className="text-xs text-neutral-500 mt-0.5">Hành động này không thể hoàn tác.</p>
              </div>
            </div>
            
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Bạn có chắc chắn muốn xóa sản phẩm <strong className="text-neutral-900 dark:text-neutral-50">"{deleteConfirmName}"</strong> khỏi hệ thống?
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
