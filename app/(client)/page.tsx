import { HomeTemplate } from '@/shared/components/templates/home-template';
import { fetchApi } from '@/shared/lib/api';
import { Product } from '@/features/products/types/product';

// Route segment config trong Next 16.2 để kiểm soát caching
export const revalidate = 3600; // Tự động làm mới cache mỗi 1 giờ

export default async function HomePage() {
  let response: { status: string; data: Product[] };
  let products: Product[] = [];

  try {
    // Gọi API trực tiếp trên Server (RSC) để lấy danh sách cây cảnh mới nhất cho trang chủ
    response = await fetchApi<{ status: string; data: Product[] }>('/home/');
    console.log('API response on HomePage', response);
    products = response.data;
  } catch (error: unknown) {
    console.error('Failed to load products on HomePage', error);
  }

  return <HomeTemplate initialProducts={products} />;
}
