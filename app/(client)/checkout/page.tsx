"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { fetchApi } from "@/shared/lib/api";
import { Button } from "@/shared/components/atoms/button";
import { Input } from "@/shared/components/atoms/input";
import { Breadcrumb } from "@/shared/components/atoms/breadcrumb";
import Link from "next/link";
import { ShoppingCart, User, Phone, MapPin, Loader2, ArrowLeft, CheckCircle } from "lucide-react";

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    address: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const formattedPrice = (price: number) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(price);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!user) {
      setError("Vui lòng đăng nhập để đặt hàng.");
      return;
    }

    if (items.length === 0) {
      setError("Giỏ hàng trống.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetchApi<{ status: string; message: string; order_id: number }>(
        "/orders/checkout/",
        {
          method: "POST",
          body: JSON.stringify({
            full_name: form.full_name,
            phone: form.phone,
            address: form.address,
            items: items.map((item) => ({ id: item.id, qty: item.quantity })),
          }),
        }
      );

      if (response.status === "success") {
        clearCart();
        router.push(`/orders/${response.order_id}`);
      } else {
        setError((response as any).message || "Đặt hàng thất bại");
      }
    } catch (err: any) {
      setError(err.message || "Lỗi kết nối máy chủ");
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0 && !loading) {
    return (
      <div className="container mx-auto px-4 py-20 text-center animate-scale-in">
        <div className="inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-neutral-100 mb-6">
          <ShoppingCart className="w-12 h-12 text-neutral-300" />
        </div>
        <p className="text-xl font-semibold text-neutral-700 mb-2">Giỏ hàng trống</p>
        <p className="text-neutral-500 mb-6">Hãy thêm sản phẩm trước khi đặt hàng!</p>
        <Link href="/store">
          <Button size="lg">Xem sản phẩm</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 sm:py-10 max-w-2xl animate-fade-in-up">
      <Breadcrumb items={[{ label: "Thanh toán" }]} />

      <Link href="/cart" className="text-green-600 hover:text-green-700 hover:underline mb-6 inline-flex items-center gap-1.5 text-sm font-medium transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Quay lại giỏ hàng
      </Link>

      <h1 className="text-2xl sm:text-3xl font-extrabold mb-2 flex items-center gap-2">
        <CheckCircle className="w-7 h-7 text-green-600" />
        Đặt hàng
      </h1>
      <p className="text-neutral-500 mb-6 sm:mb-8">Vui lòng điền thông tin giao hàng để hoàn tất đơn hàng.</p>

      {!user && (
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl mb-6 animate-fade-in-down flex items-center gap-3">
          <span className="text-xl shrink-0">🔐</span>
          <p className="text-amber-800 text-sm">
            Vui lòng{" "}
            <Link href="/login" className="text-blue-600 font-semibold hover:underline">
              đăng nhập
            </Link>{" "}
            để đặt hàng.
          </p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-2xl mb-6 text-red-700 text-sm animate-fade-in-down flex items-center gap-3">
          <span className="text-lg shrink-0">⚠️</span>
          {error}
        </div>
      )}

      {/* Tóm tắt giỏ hàng */}
      <div className="bg-white border border-neutral-100 rounded-2xl p-5 mb-6 shadow-sm animate-fade-in-up">
        <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-green-600" />
          Đơn hàng ({items.length} món)
        </h3>
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="flex justify-between text-sm py-1.5 border-b border-neutral-100 last:border-0">
              <span className="flex items-center gap-2">
                <span className="font-medium">{item.name}</span>
                <span className="text-neutral-400">× {item.quantity}</span>
              </span>
              <span className="font-semibold">{formattedPrice(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>
        <hr className="my-3" />
        <div className="flex justify-between font-bold text-lg">
          <span>Tổng:</span>
          <span className="text-green-700">{formattedPrice(subtotal)}</span>
        </div>
      </div>

      {/* Form đặt hàng */}
      <form onSubmit={handleSubmit} className="space-y-4 bg-white border border-neutral-100 rounded-2xl p-5 sm:p-6 shadow-sm animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
        <div>
          <label className="block text-sm font-semibold text-neutral-700 mb-1.5 flex items-center gap-1.5">
            <User className="w-4 h-4 text-green-600" />
            Họ và tên <span className="text-red-500">*</span>
          </label>
          <Input
            name="full_name"
            value={form.full_name}
            onChange={handleChange}
            required
            placeholder="Nguyễn Văn A"
            className="w-full"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-neutral-700 mb-1.5 flex items-center gap-1.5">
            <Phone className="w-4 h-4 text-green-600" />
            Số điện thoại <span className="text-red-500">*</span>
          </label>
          <Input
            name="phone"
            value={form.phone}
            onChange={handleChange}
            required
            placeholder="0901234567"
            className="w-full"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-neutral-700 mb-1.5 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-green-600" />
            Địa chỉ giao hàng <span className="text-red-500">*</span>
          </label>
          <Input
            name="address"
            value={form.address}
            onChange={handleChange}
            required
            placeholder="123 Lê Lợi, Quận 1, TP. Hồ Chí Minh"
            className="w-full"
          />
          <p className="text-xs text-neutral-400 mt-1.5">
            Địa chỉ sẽ được dùng để tìm chi nhánh gần nhất.
          </p>
        </div>

        <Button type="submit" className="w-full gap-2 active:scale-[0.98] transition-transform" size="lg" disabled={loading || !user}>
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Đang đặt hàng...
            </>
          ) : (
            <>
              <CheckCircle className="w-4 h-4" />
              Xác nhận đặt hàng
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
