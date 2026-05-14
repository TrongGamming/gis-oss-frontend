'use client';

import { useState } from 'react';
import { z } from 'zod';
import { toast } from 'sonner';

import { Button } from '@/shared/components/atoms/button';
import { Input } from '@/shared/components/atoms/input';
import { Label } from '@/shared/components/atoms/label';
import { fetchApi, setAccessToken } from '@/shared/lib/api';
import { LoginResponse } from '../../types/auth';

// 1. Schema Validation (Giữ nguyên)
const loginSchema = z.object({
  username: z.string().min(3, 'Tên đăng nhập tối thiểu 3 ký tự'),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
});

export function LoginForm() {
  const [isLoading, setIsLoading] = useState(false);
  // State tự quản lý lỗi thay vì dùng thư viện
  const [errors, setErrors] = useState<Record<string, string>>({});

  // 2. Xử lý Submit bằng FormData thuần (Chuẩn web hiện đại)
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); // Chặn hành vi reload trang mặc định
    setIsLoading(true);
    setErrors({}); // Xóa lỗi cũ

    // Lấy dữ liệu trực tiếp từ các thẻ input thông qua thuộc tính 'name'
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    // 3. Validate bằng Zod
    const parsed = loginSchema.safeParse(data);

    if (!parsed.success) {
      // Ép kiểu lỗi của Zod thành object { field_name: "error_message" }
      const fieldErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        fieldErrors[String(issue.path[0])] = issue.message;
      });
      setErrors(fieldErrors);
      setIsLoading(false);
      return;
    }

    // 4. Gọi API nếu dữ liệu hợp lệ
    try {
      const res = await fetchApi<LoginResponse>('/auth/login/', {
        method: 'POST',
        body: JSON.stringify(parsed.data),
      });

      // Lưu token
      setAccessToken(res.tokens.access);
      localStorage.setItem('refresh_token', res.tokens.refresh);

      toast.success(`Đăng nhập thành công! Xin chào ${res.user.username}`);

      // Chuyển hướng
      if (res.is_admin) {
        window.location.href = '/admin/dashboard';
      } else {
        window.location.href = '/';
      }
    } catch (error: any) {
      try {
        const errorData = JSON.parse(error.message);
        toast.error(`Đăng nhập thất bại (Mã lỗi: ${errorData.status})`);
      } catch {
        toast.error(error.message || 'Sai tên đăng nhập hoặc mật khẩu');
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    // Form thuần HTML, không cần wrapper <Form> của thư viện
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="username">Tên đăng nhập</Label>
        <Input
          id="username"
          name="username" // Bắt buộc có 'name' để FormData nhận diện
          placeholder="Nhập username..."
          disabled={isLoading}
        />
        {/* Render lỗi thủ công nhưng kiểm soát 100% */}
        {errors.username && (
          <p className="text-sm font-medium text-red-500">{errors.username}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Mật khẩu</Label>
        <Input
          id="password"
          name="password"
          type="password"
          placeholder="••••••••"
          disabled={isLoading}
        />
        {errors.password && (
          <p className="text-sm font-medium text-red-500">{errors.password}</p>
        )}
      </div>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? 'Đang xử lý...' : 'Đăng nhập'}
      </Button>
    </form>
  );
}
