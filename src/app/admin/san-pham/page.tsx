import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { formatPrice } from "@/features/products/format-price";
import { getAdminDemoProducts } from "@/server/admin/admin-products.service";

export const metadata: Metadata = { title: "Sản phẩm | Quản trị" };

async function AdminProducts() {
  const products = await getAdminDemoProducts();
  if (!products) redirect("/admin/dang-nhap");

  return (
    <div className="overflow-x-auto rounded-xl border border-neutral-200">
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
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-200">
          {products.map((product) => (
            <tr key={product.slug}>
              <td className="px-4 py-4">
                <div className="flex items-center gap-4">
                  <Image
                    src={product.image}
                    alt={product.imageAlt}
                    width={56}
                    height={56}
                    className="size-14 shrink-0 rounded-md object-cover"
                  />
                  <div className="space-y-1">
                    <Link
                      href={`/admin/san-pham/${product.slug}`}
                      className="font-semibold text-blue-700 hover:underline"
                    >
                      {product.name}
                    </Link>
                    <p className="text-neutral-600">{product.summary}</p>
                  </div>
                </div>
              </td>
              <td className="whitespace-nowrap px-4 py-4 font-medium">
                {formatPrice(product.price)}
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
    <main className="mx-auto max-w-5xl space-y-6 px-6 py-12">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold">Danh sách sản phẩm</h1>
        <p className="text-sm text-neutral-600">Danh mục mẫu của cửa hàng.</p>
      </header>
      <Suspense fallback={<p role="status">Đang tải danh sách sản phẩm…</p>}>
        <AdminProducts />
      </Suspense>
    </main>
  );
}
