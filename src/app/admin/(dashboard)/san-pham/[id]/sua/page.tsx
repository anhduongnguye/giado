import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { Workspace } from "@/components/admin/workspace";
import { ProductForm } from "@/features/admin-products/components/catalog-form";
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
    <Workspace
      title="Chỉnh sửa sản phẩm"
      back={{ href: "/admin/san-pham", label: "Sản phẩm" }}
    >
      <Suspense fallback={<p role="status">Đang tải biểu mẫu…</p>}>
        <EditProduct params={params} />
      </Suspense>
    </Workspace>
  );
}
