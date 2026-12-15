"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

const pageTitles: Record<string, string> = {
  "/admin": "Tổng quan",
  "/admin/don-hang": "Đơn hàng",
  "/admin/san-pham": "Sản phẩm",
  "/admin/danh-muc": "Danh mục",
  "/admin/tai-khoan": "Tài khoản",
};

export function SiteHeader() {
  return (
    <Suspense fallback={<SiteHeaderFrame pageTitle="Quản trị" />}>
      <CurrentSiteHeader />
    </Suspense>
  );
}

function CurrentSiteHeader() {
  const pathname = usePathname();
  const pageTitle =
    pageTitles[pathname] ??
    (pathname.startsWith("/admin/don-hang/")
      ? "Chi tiết đơn hàng"
      : pathname.startsWith("/admin/san-pham/")
        ? "Chi tiết sản phẩm"
        : pathname.startsWith("/admin/danh-muc/")
          ? "Chi tiết danh mục"
          : "Quản trị");

  return <SiteHeaderFrame pageTitle={pageTitle} />;
}

function SiteHeaderFrame({ pageTitle }: { pageTitle: string }) {
  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b">
      <div className="flex w-full items-center gap-2 px-4 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mx-2 h-4" />
        <h1 className="text-sm font-medium">{pageTitle}</h1>
      </div>
    </header>
  );
}
