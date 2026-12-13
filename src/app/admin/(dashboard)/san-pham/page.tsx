import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { formatPrice } from "@/features/products/format-price";
import { getAdminProductCategories } from "@/server/admin/admin-product-categories.service";
import { getAdminProducts } from "@/server/admin/admin-products.service";

export const metadata: Metadata = { title: "Sản phẩm | Quản trị" };

async function AdminProducts() {
  const [products, categories] = await Promise.all([
    getAdminProducts(),
    getAdminProductCategories(),
  ]);
  if (!products || !categories) redirect("/admin/dang-nhap");
  const categoryNames = new Map(
    categories.map((category) => [category.slug, category.name]),
  );
  if (products.length === 0) {
    return (
      <div className="space-y-4 rounded-xl border border-dashed border-neutral-300 p-8 text-center">
        <p className="text-neutral-600">Chưa có sản phẩm trong danh mục.</p>
        <Link
          className="inline-block rounded-lg bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-800"
          href="/admin/san-pham/them"
        >
          Thêm sản phẩm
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
              Sản phẩm
            </th>
            <th
              className="whitespace-nowrap px-4 py-3 font-semibold"
              scope="col"
            >
              Giá bán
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
          {products.map((product) => (
            <tr key={product.id}>
              <td className="px-4 py-4">
                <div className="flex items-center gap-4">
                  {product.image && (
                    <Image
                      src={product.image}
                      alt={product.imageAlt}
                      width={56}
                      height={56}
                      className="size-14 shrink-0 rounded-md object-cover"
                    />
                  )}
                  <div className="space-y-1">
                    <Link
                      href={`/admin/san-pham/${product.id}`}
                      className="font-semibold text-blue-700 hover:underline"
                    >
                      {product.name}
                    </Link>
                    <p className="text-xs font-medium text-neutral-500">
                      {categoryNames.get(product.category) ?? product.category}
                    </p>
                    <p className="text-neutral-600">{product.summary}</p>
                  </div>
                </div>
              </td>
              <td className="whitespace-nowrap px-4 py-4 font-medium">
                {product.price > 0 ? formatPrice(product.price) : "—"}
              </td>
              <td className="whitespace-nowrap px-4 py-4">
                {product.isActive ? "Đang mở bán" : "Đang ẩn"}
              </td>
              <td className="whitespace-nowrap px-4 py-4 text-right">
                <div className="flex justify-end gap-3">
                  <Link
                    className="font-medium text-blue-700 hover:underline"
                    href={`/admin/san-pham/${product.id}`}
                  >
                    Chi tiết
                  </Link>
                  <Link
                    className="font-medium text-neutral-700 hover:underline"
                    href={`/admin/san-pham/${product.id}/sua`}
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

export default function AdminProductsPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Danh sách sản phẩm</h1>
        <Link
          className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-800"
          href="/admin/san-pham/them"
        >
          Thêm sản phẩm
        </Link>
      </header>
      <Suspense fallback={<p role="status">Đang tải danh sách sản phẩm…</p>}>
        <AdminProducts />
      </Suspense>
    </div>
  );
}
