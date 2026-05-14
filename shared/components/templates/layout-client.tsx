"use client";

import { usePathname } from "next/navigation";
import { Header } from "../organisms/header-client";

export function LayoutClient({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <>
      <Header />
      <div key={pathname} className="min-h-screen flex flex-col animate-fade-in-up">
        {children}
      </div>
    </>
  );
}
