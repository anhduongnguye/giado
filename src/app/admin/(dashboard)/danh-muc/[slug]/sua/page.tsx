import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import "@/components/admin/admin-tabler.scss";
import { ProductCategoryForm } from "@/features/admin-product-categories/components/product-category-form";
import { getAdminProductCategoryBySlug } from "@/server/admin/admin-product-categories.service";

export const metadata: Metadata = { title: "Sửa danh mục | Quản trị" };

async function EditProductCategory({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = await getAdminProductCategoryBySlug(slug);
  if (category === undefined) redirect("/admin/dang-nhap");
  if (!category) notFound();

  return <ProductCategoryForm key={category.slug} category={category} />;
}

export default function AdminEditProductCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="admin-tabler category-editor">
      <Link className="back-link" href="/admin/danh-muc">
        <IconArrowLeft size={16} aria-hidden="true" />
        Danh mục sản phẩm
      </Link>
      <h1 className="page-title">Chỉnh sửa danh mục</h1>
      <Suspense fallback={<div role="status">Đang tải biểu mẫu…</div>}>
        <EditProductCategory params={params} />
      </Suspense>
    </div>
  );
}
