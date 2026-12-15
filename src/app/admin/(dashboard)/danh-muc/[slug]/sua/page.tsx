import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { buttonVariants } from "@/components/ui/button";
import { ProductCategoryForm } from "@/features/admin-product-categories/components/product-category-form";
import { AdminPageHeader } from "@/features/admin-shell/components/admin-page-header";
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
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <Link
        href="/admin/danh-muc"
        className={buttonVariants({ variant: "link", size: "sm" })}
      >
        Về danh sách danh mục
      </Link>
      <AdminPageHeader
        title="Chỉnh sửa danh mục"
        description="Cập nhật nội dung, thứ tự hoặc trạng thái hiển thị của danh mục."
      />
      <Suspense fallback={<p role="status">Đang tải danh mục…</p>}>
        <EditProductCategory params={params} />
      </Suspense>
    </div>
  );
}
