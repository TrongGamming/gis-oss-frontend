import { LayoutClient } from "@/shared/components/templates/layout-client";

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <LayoutClient>{children}</LayoutClient>;
}
