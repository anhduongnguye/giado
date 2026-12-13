import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { setProductCategoryStatusAction } from "@/features/admin-product-categories/product-category-status.action";
import { getAdminProductCategoryBySlug } from "@/server/admin/admin-product-categories.service";
import { getAdminProducts } from "@/server/admin/admin-products.service";

export const metadata: Metadata = { title: "Chi tiết danh mục | Quản trị" };

async function AdminProductCategory({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [category, products] = await Promise.all([
    getAdminProductCategoryBySlug(slug),
    getAdminProducts(),
  ]);
  if (category === undefined) redirect("/admin/dang-nhap");
  if (!products) redirect("/admin/dang-nhap");
  if (!category) notFound();
  const productCount = products.filter(
    (product) => product.category === category.slug,
  ).length;

  return (
    <div className="max-w-2xl space-y-6 rounded-xl border border-neutral-200 bg-white p-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold">{category.name}</h1>
        <span
          className={
            category.isActive
              ? "rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800"
              : "rounded-full bg-neutral-200 px-3 py-1 text-xs font-semibold text-neutral-700"
          }
        >
          {category.isActive ? "Đang hiển thị" : "Đang ẩn"}
        </span>
      </div>
      <p className="text-neutral-600">
        {category.description || "Chưa có mô tả danh mục."}
      </p>
      <dl className="grid gap-3 border-t border-neutral-200 pt-4 text-sm">
        <div className="flex gap-3">
          <dt className="w-36 shrink-0 text-neutral-500">Nhãn ngắn</dt>
          <dd>{category.label}</dd>
        </div>
        <div className="flex gap-3">
          <dt className="w-36 shrink-0 text-neutral-500">Mã URL</dt>
          <dd className="font-mono">{category.slug}</dd>
        </div>
        <div className="flex gap-3">
          <dt className="w-36 shrink-0 text-neutral-500">Vị trí hiển thị</dt>
          <dd>{category.sortOrder}</dd>
        </div>
        <div className="flex gap-3">
          <dt className="w-36 shrink-0 text-neutral-500">Sản phẩm đang gắn</dt>
          <dd>{productCount}</dd>
        </div>
        <div className="flex gap-3">
          <dt className="w-36 shrink-0 text-neutral-500">Tạo lúc</dt>
          <dd>
            {new Date(category.createdAt).toLocaleDateString("vi-VN", {
              timeZone: "Asia/Ho_Chi_Minh",
            })}
          </dd>
        </div>
      </dl>
      <div className="flex flex-wrap gap-3 border-t border-neutral-200 pt-4">
        <Link
          className="rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800"
          href={`/admin/danh-muc/${category.slug}/sua`}
        >
          Chỉnh sửa
        </Link>
        <form action={setProductCategoryStatusAction}>
          <input name="categorySlug" type="hidden" value={category.slug} />
          <input
            name="isActive"
            type="hidden"
            value={category.isActive ? "false" : "true"}
          />
          <button
            className="rounded-lg border border-neutral-300 px-4 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
            type="submit"
          >
            {category.isActive ? "Ẩn danh mục" : "Hiển thị lại"}
          </button>
        </form>
        <Link
          className="rounded-lg border border-neutral-300 px-4 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
          href={`/san-pham?danh-muc=${category.slug}`}
          target="_blank"
        >
          Xem ngoài trang
        </Link>
      </div>
      <p className="text-xs leading-5 text-neutral-500">
        Ẩn danh mục sẽ gỡ nó khỏi trang chủ và bộ lọc. Sản phẩm, đơn hàng và
        liên kết danh mục vẫn được giữ lại; bạn có thể hiển thị lại sau.
      </p>
    </div>
  );
}

export default function AdminProductCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        href="/admin/danh-muc"
        className="text-sm font-medium text-blue-700 hover:underline"
      >
        Về danh sách danh mục
      </Link>
      <Suspense fallback={<p role="status">Đang tải danh mục…</p>}>
        <AdminProductCategory params={params} />
      </Suspense>
    </div>
  );
}
