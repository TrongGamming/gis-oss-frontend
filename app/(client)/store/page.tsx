import { ProductGrid } from "@/features/products/components/organisms/product-grid";
import { Product, PaginatedResponse } from "@/features/products/types/product";
import { Button } from "@/shared/components/atoms/button";
import { Breadcrumb } from "@/shared/components/atoms/breadcrumb";
import { fetchApi } from "@/shared/lib/api";
import { Leaf, ChevronLeft, ChevronRight, SlidersHorizontal } from "lucide-react";

interface StorePageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function StorePage({ searchParams }: StorePageProps) {
  const params = await searchParams;
  const page = Number(params.page || "1");
  const category = (params.category as string) || "";
  const branch = (params.branch as string) || "";
  const ph = (params.ph as string) || "";

  const query = new URLSearchParams();
  query.append("page", String(page));
  if (category) query.append("category", category);
  if (branch) query.append("branch", branch);
  if (ph) query.append("ph", ph);

  let data: PaginatedResponse<Product> | null = null;
  let errorMsg = "";
  let categories: { id: number; name: string; slug: string }[] = [];
  let branches: { id: number; name: string }[] = [];

  try {
    data = await fetchApi<PaginatedResponse<Product>>(
      `/products/?${query.toString()}`
    );
  } catch (error) {
    errorMsg = "Không thể tải dữ liệu sản phẩm từ máy chủ. Vui lòng thử lại sau.";
    console.error(error);
  }

  try {
    const catRes = await fetchApi<{ status: string; data: any[] }>("/categories", { cache: "no-store" });
    if (catRes && catRes.status === "success") {
      categories = catRes.data;
    }
  } catch (error) {
    console.error("Error loading categories:", error);
  }

  try {
    const branchRes = await fetchApi<{ status: string; data: any[] }>("/gis/store-locations", { cache: "no-store" });
    if (branchRes && branchRes.status === "success") {
      branches = branchRes.data;
    }
  } catch (error) {
    console.error("Error loading branches:", error);
  }

  const totalPages = data ? Math.ceil(data.count / 6) : 0; // standard DRF size is 6

  // Generate page numbers to show
  const pageNumbers: number[] = [];
  if (totalPages > 1) {
    const start = Math.max(1, page - 2);
    const end = Math.min(totalPages, page + 2);
    for (let i = start; i <= end; i++) {
      pageNumbers.push(i);
    }
  }

  const buildUrl = (p: number) => {
    const q = new URLSearchParams();
    q.set("page", String(p));
    if (category) q.set("category", category);
    if (branch) q.set("branch", branch);
    if (ph) q.set("ph", ph);
    return `/store?${q.toString()}`;
  };

  return (
    <main className="container mx-auto px-4 py-6 sm:py-10 space-y-6 sm:space-y-8 animate-fade-in-up">
      {/* Breadcrumb */}
      <Breadcrumb
        items={[
          { label: "Cửa hàng" },
        ]}
      />

      {/* Header */}
      <div className="animate-fade-in-down">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50 flex items-center gap-2">
          <Leaf className="w-7 h-7 text-green-600 animate-pulse-soft" />
          Cửa hàng Cây cảnh & Vật tư
        </h1>
        <p className="text-muted-foreground mt-2 text-sm sm:text-base leading-relaxed">
          {data ? `${data.count} sản phẩm được tìm thấy` : "Đồng bộ trực tiếp từ Hệ thống OSS Greenshop."}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Filters */}
        <div className="lg:col-span-1">
          <form method="GET" action="/store" className="bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md border border-neutral-200/60 dark:border-neutral-800/60 rounded-2xl p-6 shadow-sm space-y-6 sticky top-6">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100 dark:border-neutral-800">
              <h2 className="font-bold text-neutral-950 dark:text-white flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-green-600" />
                Bộ lọc tìm kiếm
              </h2>
              {(category || branch || ph) && (
                <a href="/store" className="text-xs text-green-600 hover:text-green-700 font-medium">
                  Xóa bộ lọc
                </a>
              )}
            </div>

            {/* Category Filter */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">Danh mục</label>
              <select
                name="category"
                defaultValue={category}
                className="w-full rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 px-3 py-2 text-sm text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-green-500/20"
              >
                <option value="">Tất cả danh mục</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Branch Filter */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">Chi nhánh (Còn hàng)</label>
              <select
                name="branch"
                defaultValue={branch}
                className="w-full rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 px-3 py-2 text-sm text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-green-500/20"
              >
                <option value="">Tất cả chi nhánh</option>
                {branches.map((br) => (
                  <option key={br.id} value={br.id}>
                    {br.name}
                  </option>
                ))}
              </select>
            </div>

            {/* pH Filter */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">Độ pH đất ({ph || 'Bất kỳ'})</label>
              <input
                type="number"
                name="ph"
                step="0.1"
                min="0"
                max="14"
                defaultValue={ph}
                placeholder="Nhập độ pH đất (ví dụ: 6.5)..."
                className="w-full rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 px-3 py-2 text-sm text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-green-500/20"
              />
            </div>

            <Button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2 rounded-lg transition-all duration-200 shadow-sm active:scale-98 cursor-pointer">
              Áp dụng bộ lọc
            </Button>
          </form>
        </div>

        {/* Product Grid Area */}
        <div className="lg:col-span-3 space-y-6">
          {/* Active Filter Badges */}
          {(category || branch || ph) && (
            <div className="flex flex-wrap gap-2 items-center bg-neutral-50 dark:bg-neutral-900 p-3 rounded-xl border border-neutral-200/40 dark:border-neutral-800/40 animate-fade-in">
              <span className="text-xs font-semibold text-neutral-500">Đang lọc theo:</span>
              {category && (
                <span className="inline-flex items-center gap-1 bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-300 text-xs px-2.5 py-1 rounded-full border border-green-200/40">
                  Danh mục: {categories.find(c => c.slug === category)?.name || category}
                </span>
              )}
              {branch && (
                <span className="inline-flex items-center gap-1 bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-300 text-xs px-2.5 py-1 rounded-full border border-green-200/40">
                  Chi nhánh: {branches.find(b => String(b.id) === branch)?.name || `Chi nhánh #${branch}`}
                </span>
              )}
              {ph && (
                <span className="inline-flex items-center gap-1 bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-300 text-xs px-2.5 py-1 rounded-full border border-green-200/40">
                  độ pH: {ph}
                </span>
              )}
            </div>
          )}

          {/* Error or Product Grid */}
          {errorMsg ? (
            <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/50 p-6 rounded-2xl text-red-700 dark:text-red-400 animate-fade-in-up flex items-center gap-3">
              <span className="text-xl shrink-0">⚠️</span>
              <div>
                <p className="font-semibold">Lỗi tải dữ liệu</p>
                <p className="text-sm">{errorMsg}</p>
              </div>
            </div>
          ) : (
            <ProductGrid products={data?.results || []} />
          )}

          {/* Pagination */}
          {data && totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4 sm:pt-8 animate-fade-in flex-wrap">
              {/* Previous */}
              {page > 1 ? (
                <a href={buildUrl(page - 1)}>
                  <Button variant="outline" size="sm" className="gap-1.5 active:scale-95 transition-transform cursor-pointer">
                    <ChevronLeft className="w-4 h-4" />
                    Trước
                  </Button>
                </a>
              ) : (
                <Button variant="outline" size="sm" className="gap-1.5 opacity-40 pointer-events-none" disabled>
                  <ChevronLeft className="w-4 h-4" />
                  Trước
                </Button>
              )}

              {/* Page numbers */}
              {pageNumbers.map((p) => (
                <a key={p} href={buildUrl(p)}>
                  <Button
                    variant={p === page ? "default" : "ghost"}
                    size="sm"
                    className={`min-w-[36px] h-8 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${
                      p === page
                        ? "bg-green-600 text-white shadow-sm shadow-green-600/25"
                        : "text-neutral-600 dark:text-neutral-400 hover:bg-green-50 dark:hover:bg-green-950/20"
                    }`}
                  >
                    {p}
                  </Button>
                </a>
              ))}

              {/* Next */}
              {page < totalPages ? (
                <a href={buildUrl(page + 1)}>
                  <Button variant="outline" size="sm" className="gap-1.5 active:scale-95 transition-transform cursor-pointer">
                    Sau
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </a>
              ) : (
                <Button variant="outline" size="sm" className="gap-1.5 opacity-40 pointer-events-none" disabled>
                  Sau
                  <ChevronRight className="w-4 h-4" />
                </Button>
              )}
            </div>
          )}

          {data && data.results && data.results.length === 0 && !errorMsg && (
            <div className="text-center py-16 animate-fade-in bg-neutral-50 dark:bg-neutral-900/40 rounded-2xl border border-neutral-100 dark:border-neutral-800">
              <span className="text-6xl block mb-4 animate-bounce">🌱</span>
              <p className="text-neutral-500 dark:text-neutral-400 text-lg font-medium">Không tìm thấy sản phẩm nào phù hợp.</p>
              <p className="text-neutral-400 dark:text-neutral-500 text-sm mt-1">Hãy thử xóa bộ lọc hoặc chọn các tiêu chí khác.</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
