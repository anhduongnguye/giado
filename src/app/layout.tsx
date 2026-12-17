import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Giá đỡ điện thoại",
  description: "Cửa hàng giá đỡ điện thoại",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
