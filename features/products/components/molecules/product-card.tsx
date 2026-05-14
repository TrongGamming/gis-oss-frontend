"use client";

import Image from "next/image";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/atoms/card";
import { Button } from "@/shared/components/atoms/button";
import { useCart } from "@/contexts/CartContext";
import { Product } from "../../types/product";
import { ShoppingCart } from "lucide-react";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { addItem } = useCart();

  const formattedPrice = new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(product.price);

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
    });
  };

  return (
    <Card
      className="flex flex-col justify-between hover:shadow-xl transition-all duration-300 overflow-hidden group animate-fade-in-up border-0 shadow-sm hover:-translate-y-1"
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <CardHeader className="p-0 relative aspect-[4/3] bg-neutral-100 overflow-hidden">
        {product.image ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-110 transition-transform duration-500"
            sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-neutral-400 text-sm">
            Chưa có ảnh
          </div>
        )}
        <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-2.5 py-1 text-xs font-semibold rounded-lg text-green-700 shadow-sm">
          {product.category_name}
        </div>
      </CardHeader>

      <CardContent className="p-4 flex flex-col gap-3 flex-1">
        <Link
          href={`/store/${product.id}`}
          className="hover:text-green-600 transition-colors"
        >
          <CardTitle className="text-base sm:text-lg line-clamp-1">{product.name}</CardTitle>
        </Link>
        <div className="font-bold text-green-700 text-lg">{formattedPrice}</div>
        <Button
          className="w-full mt-auto gap-2 active:scale-95 transition-transform duration-150"
          variant="default"
          size="sm"
          onClick={handleAddToCart}
        >
          <ShoppingCart className="w-4 h-4" />
          Thêm vào giỏ
        </Button>
      </CardContent>
    </Card>
  );
}
