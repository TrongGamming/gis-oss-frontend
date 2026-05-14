// src/app/api/posts/route.ts
import { NextResponse } from 'next/server';

// Định nghĩa kiểu dữ liệu (tái sử dụng từ type bạn đã tạo)
import { Post } from '@/shared/types';

export async function GET(request: Request) {
  try {
    // Phân tích URL để lấy các query parameters (ví dụ: ?_limit=9)
    const { searchParams } = new URL(request.url);
    const limitParam = searchParams.get('_limit');
    const limit = limitParam ? parseInt(limitParam, 10) : 10;

    // TODO: Sau này bạn thay đoạn này bằng query database thực tế (Prisma/Drizzle)
    // Hiện tại mình tạo mock data an toàn
    const mockPosts: Post[] = Array.from({ length: 20 }).map((_, i) => ({
      id: i + 1,
      userId: 1,
      title: `Bài viết giả lập số ${i + 1}`,
      body: `Đây là nội dung của bài viết ${i + 1}. Dữ liệu này được trả về từ Route Handler an toàn của Next.js 16.`,
    }));

    // Cắt mảng theo param limit truyền vào
    const data = mockPosts.slice(0, limit);

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error('[API_POSTS_GET] Lỗi server:', error);
    return NextResponse.json(
      { message: 'Lỗi máy chủ nội bộ', status: 500 },
      { status: 500 }
    );
  }
}
