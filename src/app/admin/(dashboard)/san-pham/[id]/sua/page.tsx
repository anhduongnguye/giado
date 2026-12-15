import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { buttonVariants } from "@/components/ui/button";
import { ProductForm } from "@/features/admin-products/components/product-form";
import { AdminPageHeader } from "@/features/admin-shell/components/admin-page-header";
import { getAdminProductCategories } from "@/server/admin/admin-product-categories.service";
import { getAdminProductById } from "@/server/admin/admin-products.service";

export const metadata: Metadata = { title: "Sửa sản phẩm | Quản trị" };

async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getAdminProductById(id);
  if (product === undefined) redirect("/admin/dang-nhap");
  if (!product) notFound();

  const categories = await getAdminProductCategories();
  if (!categories) redirect("/admin/dang-nhap");
  return <ProductForm product={product} categories={categories} />;
}

export default function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <Link
        href="/admin/san-pham"
        className={buttonVariants({ variant: "link", size: "sm" })}
      >
        Về danh sách sản phẩm
      </Link>
      <AdminPageHeader
        title="Chỉnh sửa sản phẩm"
        description="Cập nhật thông tin, giá bán, ảnh, danh mục và trạng thái hiển thị."
      />
      <Suspense fallback={<p role="status">Đang tải sản phẩm…</p>}>
        <EditProduct params={params} />
      </Suspense>
    </div>
  );
}
