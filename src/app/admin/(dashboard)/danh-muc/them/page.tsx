import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { buttonVariants } from "@/components/ui/button";
import { ProductCategoryForm } from "@/features/admin-product-categories/components/product-category-form";
import { AdminPageHeader } from "@/features/admin-shell/components/admin-page-header";
import { getAdminProductCategories } from "@/server/admin/admin-product-categories.service";

export const metadata: Metadata = { title: "Thêm danh mục | Quản trị" };

async function AddProductCategoryForm() {
  const categories = await getAdminProductCategories();
  if (!categories) redirect("/admin/dang-nhap");
  return <ProductCategoryForm defaultPriority={categories.length} />;
}

export default function AdminNewProductCategoryPage() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <Link
        href="/admin/danh-muc"
        className={buttonVariants({ variant: "link", size: "sm" })}
      >
        Về danh sách danh mục
      </Link>
      <AdminPageHeader
        title="Thêm danh mục"
        description="Nhập thông tin danh mục. Mã URL sẽ được tạo tự động để dùng trong bộ lọc sản phẩm."
      />
      <Suspense fallback={<p role="status">Đang tải biểu mẫu…</p>}>
        <AddProductCategoryForm />
      </Suspense>
    </div>
  );
}
