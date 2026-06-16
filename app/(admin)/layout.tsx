"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import {
  Menu, X, LayoutDashboard, Package, Leaf, Users,
  ArrowLeft, ChevronRight, FolderOpen, MapPin, Layers
} from "lucide-react";

const navItems = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Đơn hàng", icon: Package },
  { href: "/admin/products", label: "Sản phẩm", icon: Leaf },
  { href: "/admin/categories", label: "Danh mục", icon: FolderOpen },
  { href: "/admin/branches", label: "Chi nhánh", icon: MapPin },
  { href: "/admin/stocks", label: "Tồn kho", icon: Layers },
  { href: "/admin/users", label: "Người dùng", icon: Users },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!user) router.replace("/login");
      else if (!user.is_staff) router.replace("/");
    }
  }, [user, loading, router]);

  // Close sidebar on route change (mobile)
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  // Close sidebar on Escape
  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => { if (e.key === "Escape") setSidebarOpen(false); };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, []);

  const isActive = useCallback(
    (href: string) =>
      href === "/admin/dashboard"
        ? pathname === "/admin/dashboard"
        : pathname.startsWith(href),
    [pathname]
  );

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-neutral-50">
        <div className="flex flex-col items-center gap-3 animate-fade-in-up">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-neutral-200 border-t-green-600" />
          <p className="text-sm text-neutral-500">Đang tải...</p>
        </div>
      </div>
    );
  }

  if (!user || !user.is_staff) return null;

  return (
    <div className="flex h-screen bg-neutral-50 overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-neutral-200 flex flex-col shrink-0 transform transition-transform duration-300 ease-out lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-5 border-b border-neutral-200 flex items-center justify-between">
          <Link href="/admin/dashboard" className="flex items-center gap-2">
            <span className="text-xl font-bold text-green-700">GIS OSS</span>
            <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
              Admin
            </span>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 text-neutral-400 hover:text-neutral-600 rounded-lg hover:bg-neutral-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive(item.href)
                    ? "bg-green-50 text-green-700 shadow-sm"
                    : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 hover:translate-x-0.5"
                }`}
              >
                <Icon className={`w-4 h-4 transition-transform duration-200 ${isActive(item.href) ? "scale-110" : ""}`} />
                {item.label}
                {isActive(item.href) && (
                  <ChevronRight className="w-3 h-3 ml-auto" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-neutral-200">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Về trang chủ
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar (mobile) */}
        <div className="lg:hidden flex items-center gap-3 px-4 py-3 bg-white border-b shadow-sm">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-1.5 text-neutral-600 hover:text-green-600 rounded-lg hover:bg-green-50 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link href="/admin/dashboard" className="text-lg font-bold text-green-700">
            GIS OSS Admin
          </Link>
        </div>

        <main className="flex-1 overflow-auto">
          <div className="p-4 md:p-6 animate-fade-in-up">{children}</div>
        </main>
      </div>
    </div>
  );
}
