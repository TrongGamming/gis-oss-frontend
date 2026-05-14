import { ProductDetailView } from '@/features/products/components/organisms/product-detail-view';
import { fetchApi } from '@/shared/lib/api';
import { ProductDetail } from '@/features/products/types/product';
import { Breadcrumb } from '@/shared/components/atoms/breadcrumb';
import { notFound } from 'next/navigation';

export const revalidate = 3600;

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { id } = await params;

  try {
    const response = await fetchApi<{ status: string; data: ProductDetail }>(
      `/products/${id}`
    );

    if (response.status !== 'success' || !response.data) {
      notFound();
    }

    return (
      <>
        <Breadcrumb items={[{ label: "Cửa hàng", href: "/store" }, { label: "Chi tiết sản phẩm" }]} />
        <ProductDetailView product={response.data} />
      </>
    );
  } catch {
    notFound();
  }
}
