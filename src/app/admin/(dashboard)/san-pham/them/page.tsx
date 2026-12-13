import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ProductForm } from "@/features/admin-products/components/product-form";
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
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/admin/san-pham"
        className="text-sm font-medium text-blue-700 hover:underline"
      >
        Về danh sách sản phẩm
      </Link>
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">Thêm sản phẩm</h1>
        <p className="text-sm text-neutral-600">
          Điền thông tin sản phẩm, chọn danh mục và quyết định sản phẩm có được
          hiển thị công khai ngay hay chưa.
        </p>
      </header>
      <Suspense fallback={<p role="status">Đang tải biểu mẫu…</p>}>
        <AddProductForm />
      </Suspense>
    </div>
  );
}
