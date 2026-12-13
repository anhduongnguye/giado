import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getAdminProductCategories } from "@/server/admin/admin-product-categories.service";
import { getAdminProducts } from "@/server/admin/admin-products.service";

export const metadata: Metadata = { title: "Danh mục sản phẩm | Quản trị" };

async function AdminCategories() {
  const [categories, products] = await Promise.all([
    getAdminProductCategories(),
    getAdminProducts(),
  ]);
  if (!categories || !products) redirect("/admin/dang-nhap");
  const productCounts = products.reduce<Map<string, number>>(
    (counts, product) => {
      counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
      return counts;
    },
    new Map(),
  );

  if (categories.length === 0) {
    return (
      <div className="space-y-4 rounded-xl border border-dashed border-neutral-300 p-8 text-center">
        <p className="text-neutral-600">Chưa có danh mục sản phẩm.</p>
        <Link
          className="inline-block rounded-lg bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-800"
          href="/admin/danh-muc/them"
        >
          Thêm danh mục
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-neutral-50">
          <tr>
            <th className="px-4 py-3 font-semibold" scope="col">
              Danh mục
            </th>
            <th
              className="whitespace-nowrap px-4 py-3 font-semibold"
              scope="col"
            >
              Vị trí
            </th>
            <th
              className="whitespace-nowrap px-4 py-3 font-semibold"
              scope="col"
            >
              Sản phẩm
            </th>
            <th
              className="whitespace-nowrap px-4 py-3 font-semibold"
              scope="col"
            >
              Trạng thái
            </th>
            <th className="px-4 py-3 text-right font-semibold" scope="col">
              Hành động
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-200">
          {categories.map((category) => (
            <tr key={category.slug}>
              <td className="px-4 py-4">
                <div className="space-y-1">
                  <Link
                    className="font-semibold text-blue-700 hover:underline"
                    href={`/admin/danh-muc/${category.slug}`}
                  >
                    {category.name}
                  </Link>
                  <p className="text-xs font-medium text-neutral-500">
                    {category.label}
                  </p>
                  <p className="font-mono text-xs text-neutral-500">
                    {category.slug}
                  </p>
                  {category.description && (
                    <p className="max-w-2xl text-neutral-600">
                      {category.description}
                    </p>
                  )}
                </div>
              </td>
              <td className="px-4 py-4">{category.sortOrder}</td>
              <td className="px-4 py-4">
                {productCounts.get(category.slug) ?? 0}
              </td>
              <td className="whitespace-nowrap px-4 py-4">
                {category.isActive ? "Đang hiển thị" : "Đang ẩn"}
              </td>
              <td className="whitespace-nowrap px-4 py-4 text-right">
                <div className="flex justify-end gap-3">
                  <Link
                    className="font-medium text-blue-700 hover:underline"
                    href={`/admin/danh-muc/${category.slug}`}
                  >
                    Chi tiết
                  </Link>
                  <Link
                    className="font-medium text-neutral-700 hover:underline"
                    href={`/admin/danh-muc/${category.slug}/sua`}
                  >
                    Sửa
                  </Link>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminCategoriesPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Danh mục sản phẩm</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Quản lý tên, mô tả, thứ tự và trạng thái hiển thị của danh mục.
          </p>
        </div>
        <Link
          className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-800"
          href="/admin/danh-muc/them"
        >
          Thêm danh mục
        </Link>
      </header>
      <Suspense fallback={<p role="status">Đang tải danh mục…</p>}>
        <AdminCategories />
      </Suspense>
    </div>
  );
}
