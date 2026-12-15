import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { buttonVariants } from "@/components/ui/button";
import { ProductForm } from "@/features/admin-products/components/product-form";
import { AdminPageHeader } from "@/features/admin-shell/components/admin-page-header";
import { hasAdminSession } from "@/server/admin/admin.auth";
import { getAdminProductCategories } from "@/server/admin/admin-product-categories.service";

export const metadata: Metadata = { title: "Thêm sản phẩm | Quản trị" };

async function AddProductForm() {
  if (!(await hasAdminSession())) redirect("/admin/dang-nhap");
  const categories = await getAdminProductCategories();
  if (!categories) redirect("/admin/dang-nhap");
  return (
    <ProductForm categories={categories.filter((item) => item.isActive)} />
  );
}

export default function AdminNewProductPage() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <Link
        href="/admin/san-pham"
        className={buttonVariants({ variant: "link", size: "sm" })}
      >
        Về danh sách sản phẩm
      </Link>
      <AdminPageHeader
        title="Thêm sản phẩm"
        description="Điền thông tin sản phẩm, chọn danh mục và quyết định sản phẩm có được hiển thị công khai ngay hay chưa."
      />
      <Suspense fallback={<p role="status">Đang tải biểu mẫu…</p>}>
        <AddProductForm />
      </Suspense>
    </div>
  );
}
