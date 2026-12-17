import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import "@/components/admin/admin-tabler.scss";
import { ProductCategoryForm } from "@/features/admin-product-categories/components/product-category-form";
import { getAdminProductCategories } from "@/server/admin/admin-product-categories.service";

export const metadata: Metadata = { title: "Thêm danh mục | Quản trị" };

async function AddProductCategoryForm() {
  const categories = await getAdminProductCategories();
  if (!categories) redirect("/admin/dang-nhap");
  return <ProductCategoryForm defaultPriority={categories.length} />;
}

export default function AdminNewProductCategoryPage() {
  return (
    <div className="admin-tabler category-editor">
      <Link className="back-link" href="/admin/danh-muc">
        <IconArrowLeft size={16} aria-hidden="true" />
        Danh mục sản phẩm
      </Link>
      <h1 className="page-title">Thêm danh mục</h1>
      <Suspense fallback={<div role="status">Đang tải biểu mẫu…</div>}>
        <AddProductCategoryForm />
      </Suspense>
    </div>
  );
}
