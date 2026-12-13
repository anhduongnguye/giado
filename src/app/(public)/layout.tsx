import Link from "next/link";
import type { ReactNode } from "react";
import { SiteFooter } from "@/features/store/components/site-footer";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-[#faf9f6] text-[#28271f] [&>main]:flex-1">
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#faf9f6]/90 backdrop-blur-xl">
        <nav
          aria-label="Điều hướng chính"
          className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-5 px-5 sm:px-8 lg:px-12"
        >
          <Link className="flex shrink-0 items-center gap-3" href="/">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-[#29372f] text-sm font-semibold tracking-tight text-white">
              GĐ
            </span>
            <span className="leading-tight">
              <span className="block font-semibold tracking-tight">
                Giá đỡ điện thoại
              </span>
              <span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.18em] text-stone-500">
                Phụ kiện mỗi ngày
              </span>
            </span>
          </Link>
          <div className="flex items-center gap-5 sm:gap-8">
            <Link
              className="text-sm font-medium text-stone-600 transition hover:text-[#29372f]"
              href="/"
            >
              Trang chủ
            </Link>
            <Link
              className="text-sm font-medium text-stone-600 transition hover:text-[#29372f]"
              href="/san-pham"
            >
              Sản phẩm
            </Link>
            <Link
              className="hidden rounded-full bg-[#29372f] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#3c5145] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#29372f] sm:inline-flex"
              href="/san-pham"
            >
              Khám phá
            </Link>
          </div>
        </nav>
      </header>
      {children}
      <SiteFooter />
    </div>
  );
}
