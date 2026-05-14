// src/shared/lib/api.ts

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api/v1';

// Biến lưu access token trong Memory (chỉ hoạt động ở Client-side)
let memoryAccessToken: string | null = null;

export const setAccessToken = (token: string | null) => {
  memoryAccessToken = token;
};

export async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {},
  _isRetry = false // Cờ nội bộ để tránh lặp vô hạn khi refresh token
): Promise<T> {
  const normalizedEndpoint = endpoint.startsWith('/')
    ? endpoint
    : '/' + endpoint;
  const url = `${BASE_URL}${normalizedEndpoint}`;
  console.log(`[API FETCH] ${options.method || 'GET'} ${url}`);

  // 1. Xử lý Headers & Tự động gắn Token
  const headers = new Headers(options.headers);

  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  // Chỉ gắn token nếu đang ở môi trường Client (trình duyệt) và có token
  if (typeof window !== 'undefined' && memoryAccessToken) {
    headers.set('Authorization', `Bearer ${memoryAccessToken}`);
  }

  const config: RequestInit = {
    ...options,
    headers,
    cache: options.cache ?? 'force-cache',
  };

  try {
    let response = await fetch(url, config);

    // 2. Logic "Interceptor": Bắt lỗi 401 và tự động Refresh Token
    if (response.status === 401 && !_isRetry && typeof window !== 'undefined') {
      const refreshToken = localStorage.getItem('refresh_token');

      if (refreshToken) {
        try {
          // Gọi API refresh (Dùng fetch cơ bản, không gọi lại fetchApi để tránh lặp)codex
          const refreshRes = await fetch(`${BASE_URL}/auth/token/refresh/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh: refreshToken }),
          });

          if (!refreshRes.ok) throw new Error('Refresh token hết hạn');

          const refreshData = await refreshRes.json();

          // Lưu token mới
          setAccessToken(refreshData.access);

          // 3. Thực hiện lại request ban đầu với token mới
          headers.set('Authorization', `Bearer ${refreshData.access}`);
          response = await fetch(url, { ...config, headers });
        } catch (refreshErr) {
          // Nếu refresh lỗi -> Đăng xuất người dùng
          setAccessToken(null);
          localStorage.removeItem('refresh_token');
          window.location.href = '/login'; // Đá ra trang đăng nhập
          throw new Error(
            'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
          );
        }
      }
    }

    // 3. Xử lý lỗi HTTP thông thường
    if (!response.ok) {
      throw new Error(
        JSON.stringify({
          message: `HTTP Error: ${response.statusText}`,
          status: response.status,
        })
      );
    }

    return (await response.json()) as T;
  } catch (error) {
    console.error(`[API FETCH ERROR] ${url}:`, error);

    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Lỗi kết nối máy chủ không xác định.');
  }
}
