'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { fetchApi } from '@/shared/lib/api';
import { 
  Search, 
  Filter, 
  ShoppingBag, 
  DollarSign, 
  Clock, 
  CheckCircle2, 
  Truck,
  XCircle, 
  Eye, 
  RefreshCw,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/shared/components/atoms/button';
import { toast } from 'sonner';

interface Order {
  id: number;
  full_name: string;
  phone: string;
  total_price: string;
  status: string;
  status_display: string;
  item_count: number;
  created_at: string;
}

const STATUS_TABS = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'PENDING', label: 'Chờ xử lý', color: 'bg-amber-500' },
  { value: 'CONFIRMED', label: 'Đã xác nhận', color: 'bg-blue-500' },
  { value: 'SHIPPING', label: 'Đang giao', color: 'bg-indigo-500' },
  { value: 'COMPLETED', label: 'Hoàn thành', color: 'bg-green-500' },
  { value: 'CANCELLED', label: 'Đã hủy', color: 'bg-red-500' },
];

const statusStyles: Record<string, string> = {
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/50',
  CONFIRMED: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/50',
  SHIPPING: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-900/50',
  COMPLETED: 'bg-green-50 text-green-700 border-green-200 dark:bg-green-950/20 dark:text-green-400 dark:border-green-900/50',
  CANCELLED: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/50',
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  
  // Search & Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  const fetchOrders = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    
    try {
      const res = await fetchApi<{ status: string; data: Order[] }>('/admin/orders/');
      if (res.status === 'success') {
        setOrders(res.data);
        setError('');
      } else {
        throw new Error('Yêu cầu không thành công');
      }
    } catch (e: any) {
      setError(e.message || 'Không thể tải danh sách đơn hàng');
      toast.error('Lỗi khi đồng bộ danh sách đơn hàng');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const VND = (n: string | number) => Number(n).toLocaleString('vi-VN') + ' đ';

  // Thống kê đơn hàng (Memoized)
  const stats = useMemo(() => {
    let pendingCount = 0;
    let shippingCount = 0;
    let completedCount = 0;
    let revenue = 0;

    orders.forEach((o) => {
      if (o.status === 'PENDING') pendingCount++;
      else if (o.status === 'SHIPPING') shippingCount++;
      else if (o.status === 'COMPLETED') {
        completedCount++;
        revenue += Number(o.total_price);
      }
    });

    return {
      total: orders.length,
      pending: pendingCount,
      shipping: shippingCount,
      completed: completedCount,
      revenue,
    };
  }, [orders]);

  // Bộ lọc tìm kiếm & trạng thái (Memoized)
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesStatus = selectedStatus === 'ALL' || o.status === selectedStatus;
      
      const searchLower = searchTerm.toLowerCase().trim();
      const matchesSearch = 
        searchLower === '' ||
        o.id.toString().includes(searchLower) ||
        o.full_name.toLowerCase().includes(searchLower) ||
        o.phone.includes(searchLower);

      return matchesStatus && matchesSearch;
    });
  }, [orders, selectedStatus, searchTerm]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse-soft">
        <div className="flex justify-between items-center">
          <div className="h-8 w-48 bg-neutral-200 dark:bg-neutral-800 rounded-lg" />
          <div className="h-10 w-24 bg-neutral-200 dark:bg-neutral-800 rounded-lg" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-24 bg-neutral-100 dark:bg-neutral-800 rounded-2xl border dark:border-neutral-800" />
          ))}
        </div>
        <div className="h-12 bg-neutral-100 dark:bg-neutral-800 rounded-xl" />
        <div className="h-96 bg-neutral-50 dark:bg-neutral-900 rounded-2xl border dark:border-neutral-800" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Title section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-neutral-900 dark:text-neutral-50 tracking-tight">Quản lý Đơn hàng</h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">Xử lý, theo dõi và in hóa đơn cho khách hàng.</p>
        </div>
        <Button 
          onClick={() => fetchOrders(true)} 
          disabled={refreshing}
          variant="outline"
          className="w-full sm:w-auto gap-2 border-neutral-200 dark:border-neutral-800 font-medium cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 text-neutral-500 ${refreshing ? 'animate-spin text-green-600' : ''}`} />
          {refreshing ? 'Đang cập nhật...' : 'Đồng bộ'}
        </Button>
      </div>

      {/* Stats Dashboard Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-800/60 rounded-2xl p-4 shadow-xs flex items-center justify-between transition-all hover:shadow-md">
          <div className="space-y-1">
            <span className="text-xs text-neutral-400 font-medium uppercase tracking-wider">Tổng Đơn Hàng</span>
            <p className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">{stats.total}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center border border-neutral-100 dark:border-neutral-800 shrink-0">
            <ShoppingBag className="w-5 h-5 text-neutral-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-800/60 rounded-2xl p-4 shadow-xs flex items-center justify-between transition-all hover:shadow-md">
          <div className="space-y-1">
            <span className="text-xs text-neutral-400 font-medium uppercase tracking-wider">Chờ Xử Lý</span>
            <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{stats.pending}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/20 flex items-center justify-center border border-amber-100/50 dark:border-amber-900/30 shrink-0">
            <Clock className="w-5 h-5 text-amber-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-800/60 rounded-2xl p-4 shadow-xs flex items-center justify-between transition-all hover:shadow-md">
          <div className="space-y-1">
            <span className="text-xs text-neutral-400 font-medium uppercase tracking-wider">Đang Vận Chuyển</span>
            <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{stats.shipping}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/20 flex items-center justify-center border border-indigo-100/50 dark:border-indigo-900/30 shrink-0">
            <Truck className="w-5 h-5 text-indigo-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-800/60 rounded-2xl p-4 shadow-xs flex items-center justify-between transition-all hover:shadow-md">
          <div className="space-y-1">
            <span className="text-xs text-neutral-400 font-medium uppercase tracking-wider">Đã Hoàn Thành</span>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.completed}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-green-50 dark:bg-green-950/20 flex items-center justify-center border border-green-100/50 dark:border-green-900/30 shrink-0">
            <CheckCircle2 className="w-5 h-5 text-green-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-800/60 rounded-2xl p-4 shadow-xs flex items-center justify-between sm:col-span-2 lg:col-span-1 transition-all hover:shadow-md">
          <div className="space-y-1">
            <span className="text-xs text-neutral-400 font-medium uppercase tracking-wider font-semibold flex items-center gap-1 text-green-600 dark:text-green-500">
              <TrendingUp className="w-3.5 h-3.5" /> Doanh Thu
            </span>
            <p className="text-xl font-black text-green-700 dark:text-green-400 truncate">{VND(stats.revenue)}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-green-50 dark:bg-green-950/20 flex items-center justify-center border border-green-100/50 dark:border-green-900/30 shrink-0">
            <DollarSign className="w-5 h-5 text-green-600" />
          </div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-xs border border-neutral-200/60 dark:border-neutral-800/60 p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Search bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Tìm theo Mã ĐH, Tên khách hàng, Số điện thoại..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950/20 rounded-xl text-sm placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-600 transition-all text-neutral-800 dark:text-neutral-200"
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 text-xs font-semibold px-1 py-0.5 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-850"
              >
                Clear
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs text-neutral-400 dark:text-neutral-500 shrink-0 self-end md:self-auto">
            <Filter className="w-3.5 h-3.5" />
            Hiển thị {filteredOrders.length} / {orders.length} đơn hàng
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-neutral-100 dark:border-neutral-800 pb-1 overflow-x-auto">
          {STATUS_TABS.map((tab) => {
            const count = tab.value === 'ALL' 
              ? orders.length 
              : orders.filter(o => o.status === tab.value).length;
            const isActive = selectedStatus === tab.value;

            return (
              <button
                key={tab.value}
                onClick={() => setSelectedStatus(tab.value)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all border shrink-0 cursor-pointer active:scale-95 ${
                  isActive
                    ? 'bg-neutral-900 text-white border-neutral-900 dark:bg-neutral-50 dark:text-neutral-950 dark:border-neutral-50'
                    : 'bg-neutral-50 hover:bg-neutral-100 border-neutral-200/60 dark:bg-neutral-950 dark:hover:bg-neutral-850 dark:border-neutral-800/80 text-neutral-600 dark:text-neutral-400'
                }`}
              >
                {tab.color && (
                  <span className={`w-2 h-2 rounded-full ${tab.color}`} />
                )}
                {tab.label}
                <span className={`ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] ${
                  isActive 
                    ? 'bg-neutral-700 text-neutral-100 dark:bg-neutral-200 dark:text-neutral-800' 
                    : 'bg-neutral-200/60 text-neutral-500 dark:bg-neutral-850 dark:text-neutral-400'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders Table Container */}
      {error && (
        <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 p-4 rounded-2xl text-red-700 dark:text-red-400 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p className="font-medium">{error}</p>
        </div>
      )}

      {filteredOrders.length === 0 ? (
        <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-xs border border-neutral-200/60 dark:border-neutral-800/60 p-16 text-center space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-850">
            <ShoppingBag className="w-8 h-8 text-neutral-300 dark:text-neutral-700" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-neutral-800 dark:text-neutral-200">Không tìm thấy đơn hàng</h3>
            <p className="text-sm text-neutral-400 max-w-sm mx-auto">
              Không có đơn hàng nào khớp với từ khóa tìm kiếm hoặc trạng thái đã chọn.
            </p>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => { setSearchTerm(''); setSelectedStatus('ALL'); }}
            className="cursor-pointer font-semibold"
          >
            Xóa bộ lọc
          </Button>
        </div>
      ) : (
        <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-xs border border-neutral-200/60 dark:border-neutral-800/60 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-neutral-50/70 dark:bg-neutral-950/30 text-neutral-500 dark:text-neutral-400 border-b border-neutral-200/60 dark:border-neutral-800/60">
                <tr>
                  <th className="text-left p-4 font-semibold tracking-wider w-24">Mã ĐH</th>
                  <th className="text-left p-4 font-semibold tracking-wider">Khách hàng</th>
                  <th className="text-left p-4 font-semibold tracking-wider w-36">Số điện thoại</th>
                  <th className="text-center p-4 font-semibold tracking-wider w-20">SL</th>
                  <th className="text-right p-4 font-semibold tracking-wider w-36">Tổng thanh toán</th>
                  <th className="text-center p-4 font-semibold tracking-wider w-36">Trạng thái</th>
                  <th className="text-left p-4 font-semibold tracking-wider w-32">Ngày đặt</th>
                  <th className="text-center p-4 font-semibold tracking-wider w-24">Xem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/50 text-neutral-700 dark:text-neutral-300">
                {filteredOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/20 transition-all group">
                    <td className="p-4 font-bold text-neutral-800 dark:text-neutral-200">
                      <Link href={`/admin/orders/${o.id}`} className="text-green-600 dark:text-green-500 font-bold hover:underline">
                        #{o.id}
                      </Link>
                    </td>
                    <td className="p-4">
                      <div className="font-semibold text-neutral-900 dark:text-neutral-100 group-hover:text-green-600 dark:group-hover:text-green-500 transition-colors">
                        {o.full_name}
                      </div>
                    </td>
                    <td className="p-4 text-neutral-500 dark:text-neutral-400 font-mono">{o.phone}</td>
                    <td className="p-4 text-center font-semibold">{o.item_count}</td>
                    <td className="p-4 text-right font-bold text-green-700 dark:text-green-500 font-mono">
                      {VND(o.total_price)}
                    </td>
                    <td className="p-4 text-center">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${statusStyles[o.status] || 'bg-neutral-100 text-neutral-600 border-neutral-200'}`}>
                        {o.status_display}
                      </span>
                    </td>
                    <td className="p-4 text-neutral-500 dark:text-neutral-400 text-xs">
                      {new Date(o.created_at).toLocaleDateString('vi-VN', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td className="p-4 text-center">
                      <Link href={`/admin/orders/${o.id}`}>
                        <button className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-500 hover:text-green-600 dark:hover:text-green-400 rounded-lg transition-colors cursor-pointer">
                          <Eye className="w-4 h-4" />
                        </button>
                      </Link>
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
