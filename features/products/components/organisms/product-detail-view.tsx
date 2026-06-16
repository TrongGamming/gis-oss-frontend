'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/shared/components/atoms/button';
import { useCart } from '@/contexts/CartContext';
import { Breadcrumb } from '@/shared/components/atoms/breadcrumb';
import { ProductDetail } from '@/features/products/types/product';
import {
  ShoppingCart,
  ArrowLeft,
  Thermometer,
  Droplets,
  TestTube,
  Mountain,
  Leaf,
} from 'lucide-react';

interface ProductDetailViewProps {
  product: ProductDetail;
}

export function ProductDetailView({ product }: ProductDetailViewProps) {
  const { addItem } = useCart();

  const formattedPrice = new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(Number(product.price));

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      image: product.image,
    });
  };

  return (
    <div className="container mx-auto px-4 py-6 sm:py-10 animate-fade-in-up">
      {/* <Link
        href="/store"
        className="text-green-600 hover:text-green-700 hover:underline mb-4 sm:mb-6 inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Quay lại cửa hàng
      </Link> */}
      <Breadcrumb
        items={[
          { label: 'Cửa hàng', href: '/store' },
          { label: 'Chi tiết sản phẩm' },
        ]}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-10 mt-2">
        {/* Ảnh sản phẩm */}
        <div className="relative aspect-[4/3] bg-neutral-100 rounded-2xl overflow-hidden shadow-sm animate-scale-in">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-neutral-400 gap-2">
              <Leaf className="w-12 h-12 opacity-30" />
              <span>Chưa có ảnh</span>
            </div>
          )}
          <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1.5 text-sm font-semibold rounded-xl text-green-700 shadow-sm">
            {product.category_name}
          </div>
        </div>

        {/* Thông tin sản phẩm */}
        <div className="space-y-5 sm:space-y-6">
          <div className="animate-slide-in-right">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900">
              {product.name}
            </h1>
            <p className="text-xl sm:text-2xl font-bold text-green-700 mt-2">
              {formattedPrice}
            </p>
          </div>

          {product.description && (
            <div
              className="animate-slide-in-right"
              style={{ animationDelay: '0.1s' }}
            >
              <h3 className="font-semibold text-lg mb-2 text-neutral-800">
                Mô tả
              </h3>
              <p className="text-neutral-600 leading-relaxed">
                {product.description}
              </p>
            </div>
          )}

          {/* Thông số môi trường */}
          <div
            className="animate-slide-in-right"
            style={{ animationDelay: '0.2s' }}
          >
            <h3 className="font-semibold text-lg mb-3 text-neutral-800">
              Điều kiện sinh trưởng
            </h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                {
                  icon: Thermometer,
                  label: 'Nhiệt độ',
                  value: `${product.min_temp}°C – ${product.max_temp}°C`,
                },
                {
                  icon: TestTube,
                  label: 'Độ pH',
                  value: `${product.min_ph} – ${product.max_ph}`,
                },
                {
                  icon: Droplets,
                  label: 'Độ ẩm',
                  value: `${product.min_humidity}% – ${product.max_humidity}%`,
                },
                {
                  icon: Mountain,
                  label: 'Sét tối đa',
                  value: `${product.max_clay}%`,
                },
              ].map(({ icon: Icon, label, value }) => (
                <div
                  key={label}
                  className="bg-neutral-50 p-3 rounded-xl flex items-center gap-2 hover:bg-green-50 transition-colors duration-200"
                >
                  <Icon className="w-4 h-4 text-green-600 shrink-0" />
                  <div>
                    <span className="text-neutral-400 text-xs">{label}</span>
                    <p className="font-medium text-sm">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tồn kho */}
          {product.stock_detail && product.stock_detail.length > 0 && (
            <div
              className="animate-slide-in-right"
              style={{ animationDelay: '0.3s' }}
            >
              <h3 className="font-semibold text-lg mb-3 text-neutral-800">
                Tồn kho ({product.total_stock} sản phẩm)
              </h3>
              <div className="space-y-2">
                {product.stock_detail.map((s, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center text-sm bg-neutral-50 p-3 rounded-xl hover:bg-green-50 transition-colors duration-200"
                  >
                    <span className="font-medium">{s.branch_name}</span>
                    <span className="text-green-700 font-bold">
                      {s.quantity} cây
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Nút hành động */}
          <div
            className="flex flex-col sm:flex-row gap-3 pt-2 animate-slide-in-right"
            style={{ animationDelay: '0.4s' }}
          >
            <Button
              className="flex-1 gap-2 active:scale-95 transition-transform duration-150"
              size="lg"
              onClick={handleAddToCart}
            >
              <ShoppingCart className="w-5 h-5" />
              Thêm vào giỏ hàng
            </Button>
            <Button
              variant="outline"
              size="lg"
              asChild
              className="active:scale-95 transition-transform duration-150"
            >
              <Link href={`/gis/suitability?plant_id=${product.id}`}>
                Kiểm tra phù hợp
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
