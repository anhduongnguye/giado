import type { Metadata } from "next";
import Link from "next/link";
import { ProductGrid } from "@/features/products/components/product-grid";
import { demoProducts } from "@/server/products/demo-products";

export const metadata: Metadata = {
  title: "Sản phẩm | Giá đỡ điện thoại",
};

export default function ProductsPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 px-6 py-16">
      <Link
        className="inline-flex text-sm font-medium text-blue-700 hover:underline"
        href="/"
      >
        Về trang chủ
      </Link>
      <section aria-labelledby="products" className="space-y-5">
        <h1 id="products" className="text-3xl font-semibold sm:text-4xl">
          Sản phẩm
        </h1>
        <ProductGrid products={demoProducts} />
      </section>
    </main>
  );
}
