// src/features/auth/types/auth.ts

// Định nghĩa thông tin User trả về từ API
export interface User {
  id: number;
  username: string;
  email: string;
}

// Định nghĩa toàn bộ Response của luồng Đăng nhập
export interface LoginResponse {
  status: string;
  tokens: {
    refresh: string;
    access: string;
  };
  user: User;
  is_admin: boolean;
}


