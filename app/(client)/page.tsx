import { HomeTemplate } from '@/shared/components/templates/home-template';
import { fetchApi } from '@/shared/lib/api';
import { Product } from '@/features/products/types/product';

// Route segment config trong Next 16.2 để kiểm soát caching
export const revalidate = 3600; // Tự động làm mới cache mỗi 1 giờ

export default async function HomePage() {
  let response: { status: string; data: Product[] };
  let posts: Product[] = [];

  try {
    // Gọi API trực tiếp trên Server (RSC)
    // Lấy thử 9 bài viết cho giao diện đẹp
    response = await fetchApi<{ status: string; data: Product[] }>('/home/');
    console.log('API response on HomePage', response);
    posts = response.data;
  } catch (error: unknown) {
    // Trong môi trường thực tế, bạn có thể render một component <ErrorState /> ở đây
    console.error('Failed to load posts on HomePage', error);
  }

  return <HomeTemplate initialPosts={posts} />;
}
