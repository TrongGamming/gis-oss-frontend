import { Product } from "../../types/product";
import { ProductCard } from "../molecules/product-card";

interface ProductGridProps {
  products: Product[];
}

export function ProductGrid({ products }: ProductGridProps) {
  if (!products || products.length === 0) {
    return (
      <div className="w-full py-20 text-center text-neutral-500 bg-neutral-50 rounded-2xl border border-dashed border-neutral-300 animate-fade-in">
        <span className="text-5xl mb-4 block">🌱</span>
        <p className="text-lg">Không tìm thấy sản phẩm nào phù hợp với bộ lọc.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
      {products.map((product, i) => (
        <ProductCard key={product.id} product={product} index={i} />
      ))}
    </div>
  );
}
