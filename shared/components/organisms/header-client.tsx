"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/shared/components/atoms/button";
import { Menu, X, ShoppingCart, User, LogOut, MapPin, Leaf, Home, Package } from "lucide-react";

export function Header() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Add shadow on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const closeMobile = () => setMobileOpen(false);

  const navLinks = [
    { href: "/", label: "Trang chủ", icon: Home },
    { href: "/store", label: "Cửa hàng", icon: Leaf },
    { href: "/gis/suitability", label: "GIS", icon: MapPin },
    { href: "/gis/stores", label: "Cửa hàng gần bạn", icon: MapPin },
    ...(user ? [
      ...(user.is_staff ? [{ href: "/admin/dashboard", label: "Admin", icon: User }] : []),
      { href: "/orders", label: "Đơn hàng", icon: Package },
      { href: "/profile", label: user.username, icon: User },
    ] : []),
    { href: "/cart", label: `Giỏ hàng${itemCount > 0 ? ` (${itemCount > 9 ? "9+" : itemCount})` : ""}`, icon: ShoppingCart, badge: itemCount },
  ];

  return (
    <header
      className={`sticky top-0 z-50 bg-white/95 backdrop-blur-sm transition-shadow duration-300 ${
        scrolled ? "shadow-md" : "border-b shadow-sm"
      }`}
    >
      <div className="container mx-auto px-4 flex justify-between items-center h-16">
        {/* Logo */}
        <Link
          href="/"
          className="text-xl font-bold text-green-700 hover:text-green-600 transition-colors flex items-center gap-2 animate-fade-in"
        >
          <Leaf className="w-6 h-6" />
          GIS OSS
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.filter(l => l.href !== "/cart").map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="px-3 py-2 text-sm font-medium text-neutral-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all duration-200"
            >
              {link.label}
            </Link>
          ))}

          {/* Cart link with badge */}
          <Link
            href="/cart"
            className="relative px-3 py-2 text-sm font-medium text-neutral-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all duration-200"
          >
            <ShoppingCart className="w-4 h-4 inline mr-1" />
            Giỏ hàng
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center animate-scale-in">
                {itemCount > 9 ? "9+" : itemCount}
              </span>
            )}
          </Link>

          {/* Auth buttons */}
          {user ? (
            <button
              onClick={logout}
              className="ml-2 px-3 py-2 text-sm font-medium text-neutral-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
            >
              <LogOut className="w-4 h-4 inline mr-1" />
              Đăng xuất
            </button>
          ) : (
            <div className="flex items-center gap-2 ml-2">
              <Link href="/login">
                <Button variant="ghost" size="sm">Đăng nhập</Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Đăng ký</Button>
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile: cart + hamburger */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link href="/cart" className="relative p-2 text-neutral-600 hover:text-green-600 transition-colors">
            <ShoppingCart className="w-5 h-5" />
            {itemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center animate-scale-in">
                {itemCount > 9 ? "9+" : itemCount}
              </span>
            )}
          </Link>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 text-neutral-600 hover:text-green-600 transition-colors rounded-lg hover:bg-green-50"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile overlay + slide-in menu */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-300 ${
          mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          onClick={closeMobile}
        />

        {/* Slide-in panel */}
        <div
          className={`absolute top-16 right-0 h-[calc(100vh-64px)] w-72 bg-white shadow-2xl transform transition-transform duration-300 ease-out ${
            mobileOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between p-4 border-b">
            <span className="text-lg font-bold text-green-700">Menu</span>
            <button
              onClick={closeMobile}
              className="p-1 text-neutral-400 hover:text-neutral-600 transition-colors rounded-lg hover:bg-neutral-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex flex-col p-4 gap-1 overflow-y-auto">
            {navLinks.map((link, i) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMobile}
                  className={`flex items-center gap-3 px-3 py-3 text-sm font-medium rounded-lg transition-all duration-200 hover:bg-green-50 hover:text-green-700 animate-slide-in-right`}
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <Icon className="w-4 h-4" />
                  {link.label}
                  {link.badge && link.badge > 0 && (
                    <span className="ml-auto bg-red-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                      {link.badge > 9 ? "9+" : link.badge}
                    </span>
                  )}
                </Link>
              );
            })}

            <hr className="my-2" />

            {user ? (
              <button
                onClick={() => { logout(); closeMobile(); }}
                className="flex items-center gap-3 px-3 py-3 text-sm font-medium rounded-lg transition-all duration-200 hover:bg-red-50 hover:text-red-600 text-red-500"
              >
                <LogOut className="w-4 h-4" />
                Đăng xuất
              </button>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={closeMobile}
                  className="flex items-center gap-3 px-3 py-3 text-sm font-medium rounded-lg transition-all duration-200 hover:bg-green-50 hover:text-green-700"
                >
                  <User className="w-4 h-4" />
                  Đăng nhập
                </Link>
                <Link
                  href="/register"
                  onClick={closeMobile}
                >
                  <Button className="w-full mt-1" size="sm">Đăng ký</Button>
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
