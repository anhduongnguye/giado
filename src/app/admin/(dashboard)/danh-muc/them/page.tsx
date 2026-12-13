import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ProductCategoryForm } from "@/features/admin-product-categories/components/product-category-form";
import { getAdminProductCategories } from "@/server/admin/admin-product-categories.service";

export const metadata: Metadata = { title: "Thêm danh mục | Quản trị" };

async function AddProductCategoryForm() {
  const categories = await getAdminProductCategories();
  if (!categories) redirect("/admin/dang-nhap");
  return <ProductCategoryForm defaultSortOrder={categories.length} />;
}

export default function AdminNewProductCategoryPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/admin/danh-muc"
        className="text-sm font-medium text-blue-700 hover:underline"
      >
        Về danh sách danh mục
      </Link>
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">Thêm danh mục</h1>
        <p className="text-sm text-neutral-600">
          Nhập thông tin danh mục. Mã URL sẽ được tạo tự động để dùng trong bộ
          lọc sản phẩm.
        </p>
      </header>
      <Suspense fallback={<p role="status">Đang tải biểu mẫu…</p>}>
        <AddProductCategoryForm />
      </Suspense>
    </div>
  );
}
