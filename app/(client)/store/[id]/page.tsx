import { ProductDetailView } from '@/features/products/components/organisms/product-detail-view';
import { fetchApi } from '@/shared/lib/api';
import { ProductDetail } from '@/features/products/types/product';
import { notFound } from 'next/navigation';

export const revalidate = 3600;

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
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
        <ProductDetailView product={response.data} />
      </>
    );
  } catch {
    notFound();
  }
}
