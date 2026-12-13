import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ProductForm } from "@/features/admin-products/components/product-form";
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
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/admin/san-pham"
        className="text-sm font-medium text-blue-700 hover:underline"
      >
        Về danh sách sản phẩm
      </Link>
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">Chỉnh sửa sản phẩm</h1>
        <p className="text-sm text-neutral-600">
          Cập nhật thông tin, giá bán, ảnh, danh mục và trạng thái hiển thị.
        </p>
      </header>
      <Suspense fallback={<p role="status">Đang tải sản phẩm…</p>}>
        <EditProduct params={params} />
      </Suspense>
    </div>
  );
}
