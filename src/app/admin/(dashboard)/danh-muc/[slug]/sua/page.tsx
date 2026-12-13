import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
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

  return <ProductCategoryForm category={category} />;
}

export default function AdminEditProductCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/admin/danh-muc"
        className="text-sm font-medium text-blue-700 hover:underline"
      >
        Về danh sách danh mục
      </Link>
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">Chỉnh sửa danh mục</h1>
        <p className="text-sm text-neutral-600">
          Cập nhật nội dung, thứ tự hoặc trạng thái hiển thị của danh mục.
        </p>
      </header>
      <Suspense fallback={<p role="status">Đang tải danh mục…</p>}>
        <EditProductCategory params={params} />
      </Suspense>
    </div>
  );
}
