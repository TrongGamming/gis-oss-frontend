import { ProductGrid } from "@/features/products/components/organisms/product-grid";
import { Product } from "@/features/products/types/product";
import { Leaf, MapPin, ShoppingBag } from "lucide-react";
import Link from "next/link";

interface HomeTemplateProps {
  initialProducts: Product[];
}

export function HomeTemplate({ initialProducts }: HomeTemplateProps) {
  return (
    <main className="container mx-auto py-8 px-4 md:px-8">
      {/* Hero Section */}
      <div className="mb-10 text-center animate-fade-in-up">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-green-100 to-emerald-100 text-green-700 mb-6 shadow-lg shadow-green-200/50">
          <Leaf className="w-10 h-10" />
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50 leading-tight">
          Cây cảnh & Vật tư{" "}
          <span className="text-green-600">Nông nghiệp</span>
        </h1>
        <p className="text-neutral-500 dark:text-neutral-400 mt-4 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
          Hệ thống quản lý cây cảnh thông minh — Tích hợp bản đồ GIS, phân tích thổ nhưỡng và khí hậu.
        </p>
        {/* Quick action buttons */}
        <div className="flex flex-wrap justify-center gap-3 mt-6 animate-fade-in" style={{ animationDelay: "0.3s" }}>
          <Link
            href="/store"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white rounded-full text-sm font-semibold hover:bg-green-700 transition-all duration-200 shadow-sm shadow-green-600/25 active:scale-95"
          >
            <ShoppingBag className="w-4 h-4" />
            Mua sắm
          </Link>
          <Link
            href="/gis/stores"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-neutral-200 text-neutral-700 rounded-full text-sm font-semibold hover:border-green-300 hover:text-green-700 transition-all duration-200 active:scale-95"
          >
            <MapPin className="w-4 h-4" />
            Tìm chi nhánh
          </Link>
          <Link
            href="/gis/suitability"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-neutral-200 text-neutral-700 rounded-full text-sm font-semibold hover:border-green-300 hover:text-green-700 transition-all duration-200 active:scale-95"
          >
            <Leaf className="w-4 h-4" />
            Kiểm tra đất
          </Link>
        </div>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10 max-w-3xl mx-auto animate-slide-in-left">
        {[
          { label: "Sản phẩm đa dạng", value: "100+", icon: "🌿" },
          { label: "Chi nhánh toàn quốc", value: "5+", icon: "🏪" },
          { label: "Đơn hàng mỗi ngày", value: "500+", icon: "📦" },
        ].map((stat, i) => (
          <div
            key={stat.label}
            className="bg-white rounded-2xl border border-neutral-100 p-4 text-center shadow-sm hover:shadow-md transition-all duration-300"
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            <span className="text-3xl">{stat.icon}</span>
            <p className="text-2xl font-bold text-green-700 mt-1">{stat.value}</p>
            <p className="text-sm text-neutral-500">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Section heading */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-neutral-900">Sản phẩm mới nhất</h2>
        <p className="text-neutral-500 text-sm mt-1">Khám phá các loại cây cảnh và vật tư nông nghiệp chất lượng.</p>
      </div>

      <ProductGrid products={initialProducts} />

      {initialProducts.length === 0 && (
        <div className="text-center py-20 animate-fade-in">
          <span className="text-6xl">🌱</span>
          <p className="text-neutral-500 mt-4 text-lg">Chưa có sản phẩm nào. Hãy quay lại sau!</p>
        </div>
      )}
    </main>
  );
}
