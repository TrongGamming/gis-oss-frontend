'use client';

import { useState, useEffect, useCallback } from 'react';
import { fetchApi } from '@/shared/lib/api';
import { useAuth } from '@/contexts/AuthContext';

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

  useEffect(() => {
    fetchApi<{ status: string; data: User[] }>('/admin/users/')
      .then((res) => setUsers(res.data))
      .catch((e) => setError(e.message || 'Không thể tải danh sách người dùng'))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = useCallback(
    async (userId: number) => {
      if (userId === me?.id) {
        alert('Không thể xóa chính mình!');
        return;
      }
      if (!confirm(`Xóa người dùng #${userId}? Hành động này không thể hoàn tác.`)) return;
      setDeleting(userId);
      try {
        await fetchApi(`/admin/users/${userId}/delete/`, { method: 'DELETE' });
        setUsers((prev) => prev.filter((u) => u.id !== userId));
      } catch (e: any) {
        alert(e.message || 'Không thể xóa người dùng');
      } finally {
        setDeleting(null);
      }
    },
    [me?.id]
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
                        className={`text-xs font-medium ${
                          u.id === me?.id
                            ? 'text-neutral-300 cursor-not-allowed'
                            : 'text-red-500 hover:text-red-700 disabled:opacity-50'
                        }`}
                      >
                        {deleting === u.id ? '...' : 'Xóa'}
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
