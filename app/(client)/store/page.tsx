import { ProductGrid } from "@/features/products/components/organisms/product-grid";
import { Product, PaginatedResponse } from "@/features/products/types/product";
import { Input } from "@/shared/components/atoms/input";
import { Button } from "@/shared/components/atoms/button";
import { Breadcrumb } from "@/shared/components/atoms/breadcrumb";
import { fetchApi } from "@/shared/lib/api";
import { Leaf, Search, ChevronLeft, ChevronRight } from "lucide-react";

interface StorePageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function StorePage({ searchParams }: StorePageProps) {
  const params = await searchParams;
  const page = Number(params.page || "1");
  const category = (params.category as string) || "";

  const query = new URLSearchParams();
  query.append("page", String(page));
  if (category) query.append("category", category);

  let data: PaginatedResponse<Product> | null = null;
  let errorMsg = "";

  try {
    data = await fetchApi<PaginatedResponse<Product>>(
      `/products/?${query.toString()}`
    );
  } catch (error) {
    errorMsg = "Không thể tải dữ liệu từ máy chủ. Vui lòng thử lại sau.";
    console.error(error);
  }

  const totalPages = data ? Math.ceil(data.count / 12) : 0;
  const pageSize = 12;

  // Generate page numbers to show (window of 5 around current page)
  const pageNumbers: number[] = [];
  if (totalPages > 1) {
    const start = Math.max(1, page - 2);
    const end = Math.min(totalPages, page + 2);
    for (let i = start; i <= end; i++) {
      pageNumbers.push(i);
    }
  }

  const buildUrl = (p: number) =>
    `/store?page=${p}${category ? `&category=${encodeURIComponent(category)}` : ""}`;

  return (
    <main className="container mx-auto px-4 py-6 sm:py-10 space-y-6 sm:space-y-8 animate-fade-in-up">
      {/* Breadcrumb */}
      <Breadcrumb
        items={[
          { label: "Cửa hàng" },
        ]}
      />

      {/* Header & Filter */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div className="animate-fade-in-down">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 flex items-center gap-2">
            <Leaf className="w-7 h-7 text-green-600" />
            Cửa hàng Vật tư & Cây giống
          </h1>
          <p className="text-muted-foreground mt-2 text-sm sm:text-base leading-relaxed">
            {data ? `${data.count} sản phẩm` : "Đồng bộ trực tiếp từ Hệ thống OSS Greenshop."}
          </p>
        </div>

        <form className="flex w-full sm:w-auto items-center gap-2 animate-fade-in-down" style={{ animationDelay: "0.1s" }}>
          <div className="relative flex-1 sm:flex-none">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <Input
              type="text"
              name="category"
              defaultValue={category}
              placeholder="Lọc theo danh mục..."
              className="pl-9 w-full sm:w-[280px]"
            />
          </div>
          <Button type="submit" size="sm" className="gap-2 active:scale-95 transition-transform duration-150">
            <Search className="w-4 h-4" />
            Lọc
          </Button>
        </form>
      </div>

      {/* Error or Product Grid */}
      {errorMsg ? (
        <div className="bg-red-50 border border-red-200 p-6 rounded-2xl text-red-700 animate-fade-in-up flex items-center gap-3">
          <span className="text-xl shrink-0">⚠️</span>
          <div>
            <p className="font-semibold">Lỗi tải dữ liệu</p>
            <p className="text-sm">{errorMsg}</p>
          </div>
        </div>
      ) : (
        <ProductGrid products={data?.results || []} />
      )}

      {/* Pagination with page numbers */}
      {data && totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4 sm:pt-8 animate-fade-in flex-wrap">
          {/* Previous */}
          {page > 1 ? (
            <a href={buildUrl(page - 1)}>
              <Button variant="outline" size="sm" className="gap-1.5 active:scale-95 transition-transform">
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

          {/* First page + dots */}
          {pageNumbers[0] > 1 && (
            <>
              <a href={buildUrl(1)}>
                <Button
                  variant="ghost"
                  size="sm"
                  className="min-w-[36px] h-8 rounded-lg text-sm font-medium text-neutral-600 hover:bg-green-50 transition-colors"
                >
                  1
                </Button>
              </a>
              {pageNumbers[0] > 2 && (
                <span className="text-neutral-400 px-1 text-sm">...</span>
              )}
            </>
          )}

          {/* Page numbers */}
          {pageNumbers.map((p) => (
            <a key={p} href={buildUrl(p)}>
              <Button
                variant={p === page ? "default" : "ghost"}
                size="sm"
                className={`min-w-[36px] h-8 rounded-lg text-sm font-medium transition-all duration-200 ${
                  p === page
                    ? "bg-green-600 text-white shadow-sm shadow-green-600/25"
                    : "text-neutral-600 hover:bg-green-50"
                }`}
              >
                {p}
              </Button>
            </a>
          ))}

          {/* Last page + dots */}
          {pageNumbers[pageNumbers.length - 1] < totalPages && (
            <>
              {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && (
                <span className="text-neutral-400 px-1 text-sm">...</span>
              )}
              <a href={buildUrl(totalPages)}>
                <Button
                  variant="ghost"
                  size="sm"
                  className="min-w-[36px] h-8 rounded-lg text-sm font-medium text-neutral-600 hover:bg-green-50 transition-colors"
                >
                  {totalPages}
                </Button>
              </a>
            </>
          )}

          {/* Next */}
          {page < totalPages ? (
            <a href={buildUrl(page + 1)}>
              <Button variant="outline" size="sm" className="gap-1.5 active:scale-95 transition-transform">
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
        <div className="text-center py-16 animate-fade-in">
          <span className="text-6xl">🌱</span>
          <p className="text-neutral-500 mt-4 text-lg">Không tìm thấy sản phẩm nào phù hợp.</p>
        </div>
      )}
    </main>
  );
}
