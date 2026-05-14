"use client";

import Link from "next/link";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/shared/components/atoms/button";
import { Breadcrumb } from "@/shared/components/atoms/breadcrumb";
import { ShoppingCart, Trash2, Minus, Plus, ArrowRight } from "lucide-react";

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, subtotal, itemCount } = useCart();

  const formattedPrice = (price: number) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(price);

  return (
    <div className="container mx-auto px-4 py-6 sm:py-10 animate-fade-in-up">
      <Breadcrumb items={[{ label: "Giỏ hàng" }]} />

      <h1 className="text-2xl sm:text-3xl font-extrabold mb-2 flex items-center gap-2">
        <ShoppingCart className="w-7 h-7 text-green-600" />
        Giỏ hàng ({itemCount} món)
      </h1>

      {items.length === 0 ? (
        <div className="text-center py-20 animate-scale-in">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-neutral-100 mb-6">
            <ShoppingCart className="w-12 h-12 text-neutral-300" />
          </div>
          <p className="text-xl font-semibold text-neutral-700 mb-2">Giỏ hàng trống</p>
          <p className="text-neutral-500 mb-6">Hãy thêm sản phẩm để tiếp tục mua sắm!</p>
          <Link href="/store">
            <Button size="lg" className="gap-2">
              Xem sản phẩm <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 mt-6">
          {/* Danh sách sản phẩm */}
          <div className="lg:col-span-2 space-y-3">
            {items.map((item, i) => (
              <div
                key={item.id}
                className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-white rounded-2xl border border-neutral-100 shadow-sm hover:shadow-md transition-all duration-300 animate-slide-in-left"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-neutral-100 rounded-xl flex-shrink-0 flex items-center justify-center text-xs text-neutral-400 overflow-hidden">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <ShoppingCart className="w-6 h-6 opacity-30" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/store/${item.id}`}
                    className="font-semibold hover:text-green-600 transition-colors line-clamp-1 text-sm sm:text-base"
                  >
                    {item.name}
                  </Link>
                  <p className="text-green-700 font-bold mt-1 text-sm sm:text-base">{formattedPrice(item.price)}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg border border-neutral-200 flex items-center justify-center hover:bg-red-50 hover:border-red-300 transition-colors active:scale-90"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-7 sm:w-8 text-center font-semibold text-sm">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg border border-neutral-200 flex items-center justify-center hover:bg-green-50 hover:border-green-300 transition-colors active:scale-90"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
                <div className="text-right min-w-[70px] sm:min-w-[90px]">
                  <p className="font-bold text-sm sm:text-base">{formattedPrice(item.price * item.quantity)}</p>
                  <button
                    className="text-red-400 hover:text-red-600 transition-colors mt-1 active:scale-90"
                    onClick={() => removeItem(item.id)}
                  >
                    <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                </div>
              </div>
            ))}

            <Button variant="outline" size="sm" onClick={clearCart} className="mt-4 gap-1.5">
              <Trash2 className="w-3.5 h-3.5" />
              Xóa tất cả
            </Button>
          </div>

          {/* Tổng tiền */}
          <div className="lg:col-span-1 animate-slide-in-right">
            <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-5 sm:p-6 space-y-4 sticky top-20">
              <h3 className="font-bold text-lg">Tổng cộng</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-neutral-500">Tạm tính:</span>
                  <span className="font-medium">{formattedPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Phí vận chuyển:</span>
                  <span className="text-green-600">Miễn phí</span>
                </div>
                <hr />
                <div className="flex justify-between font-bold text-lg">
                  <span>Tổng:</span>
                  <span className="text-green-700">{formattedPrice(subtotal)}</span>
                </div>
              </div>
              <Link href="/checkout">
                <Button className="w-full gap-2 active:scale-[0.98] transition-transform" size="lg">
                  Tiến hành đặt hàng
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
