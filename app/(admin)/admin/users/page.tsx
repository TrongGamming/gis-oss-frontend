'use client';

import { useState, useEffect, useCallback } from 'react';
import { fetchApi } from '@/shared/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Trash2, Loader2, AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/shared/components/atoms/button';
import { toast } from 'sonner';

interface User {
  id: number;
  username: string;
  email: string;
  is_staff: boolean;
  first_name: string;
  last_name: string;
}

export default function AdminUsersPage() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState<number | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteUserId, setDeleteUserId] = useState<number | null>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchApi<{ status: string; data: User[] }>('/admin/users/');
      setUsers(res.data);
    } catch (e: any) {
      setError(e.message || 'Không thể tải danh sách người dùng');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleDelete = useCallback(
    (userId: number) => {
      if (userId === me?.id) {
        toast.error('Không thể tự xóa tài khoản của chính mình!');
        return;
      }
      setDeleteUserId(userId);
      setShowDeleteConfirm(true);
    },
    [me?.id]
  );

  const confirmDelete = useCallback(
    async () => {
      if (deleteUserId === null) return;
      setDeleting(deleteUserId);
      setShowDeleteConfirm(false);
      try {
        await fetchApi(`/admin/users/${deleteUserId}/delete/`, { method: 'DELETE' });
        setUsers((prev) => prev.filter((u) => u.id !== deleteUserId));
        toast.success(`Đã xóa người dùng #${deleteUserId} thành công!`);
      } catch (e: any) {
        toast.error(e.message || 'Không thể xóa người dùng');
      } finally {
        setDeleting(null);
        setDeleteUserId(null);
      }
    },
    [deleteUserId]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-neutral-200 border-t-green-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 p-6 rounded-lg text-red-700">
        <h3 className="font-bold mb-2">Lỗi</h3>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Quản lý người dùng</h1>
        <span className="text-sm text-neutral-500">{users.length} người dùng</span>
      </div>

      {users.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border p-12 text-center text-neutral-400">
          Chưa có người dùng nào
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-neutral-50 text-neutral-500 border-b">
                <tr>
                  <th className="text-left p-3 font-medium w-16">ID</th>
                  <th className="text-left p-3 font-medium">Username</th>
                  <th className="text-left p-3 font-medium">Email</th>
                  <th className="text-left p-3 font-medium">Họ tên</th>
                  <th className="text-center p-3 font-medium">Vai trò</th>
                  <th className="text-center p-3 font-medium w-24">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-t hover:bg-neutral-50 transition-colors">
                    <td className="p-3 text-neutral-400">#{u.id}</td>
                    <td className="p-3 font-medium">
                      {u.username}
                      {u.id === me?.id && (
                        <span className="ml-2 text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">bạn</span>
                      )}
                    </td>
                    <td className="p-3 text-neutral-500">{u.email || '—'}</td>
                    <td className="p-3">
                      {[u.last_name, u.first_name].filter(Boolean).join(' ') || '—'}
                    </td>
                    <td className="p-3 text-center">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                          u.is_staff ? 'bg-purple-100 text-purple-700' : 'bg-neutral-100 text-neutral-600'
                        }`}
                      >
                        {u.is_staff ? 'Admin' : 'User'}
                      </span>
                    </td>
                     <td className="p-3 text-center">
                      <button
                        onClick={() => handleDelete(u.id)}
                        disabled={deleting === u.id || u.id === me?.id}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          u.id === me?.id
                            ? 'text-neutral-300 dark:text-neutral-700 cursor-not-allowed'
                            : 'text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 disabled:opacity-50'
                        }`}
                      >
                        {deleting === u.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />}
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

      {/* Custom Delete Confirmation Dialog */}
      {showDeleteConfirm && deleteUserId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 w-full max-w-sm rounded-2xl shadow-xl overflow-hidden animate-scale-in p-6 space-y-4">
            <div className="flex items-center gap-3 text-red-600 dark:text-red-500">
              <div className="w-10 h-10 rounded-full bg-red-50 dark:bg-red-950/30 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-neutral-900 dark:text-neutral-50">Xác nhận xóa tài khoản</h3>
                <p className="text-xs text-neutral-500 mt-0.5">Hành động này không thể hoàn tác.</p>
              </div>
            </div>

            <div className="text-sm text-neutral-600 dark:text-neutral-400 space-y-2">
              <p>Bạn có chắc chắn muốn xóa tài khoản người dùng:</p>
              <div className="bg-neutral-50 dark:bg-neutral-950 p-3 rounded-lg border border-neutral-100 dark:border-neutral-800 text-xs">
                <p><span className="font-semibold text-neutral-500">ID:</span> #{deleteUserId}</p>
                <p><span className="font-semibold text-neutral-500">Tên tài khoản:</span> {users.find(u => u.id === deleteUserId)?.username}</p>
                <p><span className="font-semibold text-neutral-500">Email:</span> {users.find(u => u.id === deleteUserId)?.email || '—'}</p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setDeleteUserId(null);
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
