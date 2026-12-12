import Link from "next/link";
import type { ReactNode } from "react";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="border-b border-neutral-200">
        <nav
          aria-label="Cửa hàng"
          className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4"
        >
          <Link className="font-semibold" href="/">
            Giá đỡ điện thoại
          </Link>
          <Link className="text-sm font-medium hover:underline" href="/san-pham">
            Sản phẩm
          </Link>
        </nav>
      </header>
      {children}
    </>
  );
}
