import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Workspace } from "@/components/admin/workspace";
import { ProductForm } from "@/features/admin-products/components/catalog-form";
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
    <Workspace
      title="Thêm sản phẩm"
      back={{ href: "/admin/san-pham", label: "Sản phẩm" }}
    >
      <Suspense fallback={<p role="status">Đang tải biểu mẫu…</p>}>
        <AddProductForm />
      </Suspense>
    </Workspace>
  );
}
