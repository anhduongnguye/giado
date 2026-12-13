import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { LatestBlogPosts } from "@/features/blog/components/latest-blog-posts";
import { CheckoutForm } from "@/features/checkout/components/checkout-form";
import { findActiveProduct } from "@/server/products/products.repository";

export const metadata: Metadata = { title: "Đặt hàng | Giá đỡ điện thoại" };

async function CheckoutContent({
  params,
}: Pick<PageProps<"/thanh-toan/[slug]">, "params">) {
  await connection();
  const { slug } = await params;
  const product = await findActiveProduct(slug);

  if (!product) notFound();

  return (
    <>
      <Link
        className="text-sm font-medium text-blue-700 hover:underline"
        href={`/san-pham/${product.slug}`}
      >
        Quay lại sản phẩm
      </Link>
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold sm:text-4xl">Đặt hàng</h1>
        <p className="text-neutral-600">
          Điền thông tin để cửa hàng liên hệ giao hàng.
        </p>
      </header>
      <CheckoutForm
        product={{
          slug: product.slug,
          name: product.name,
          price: product.price,
        }}
      />
    </>
  );
}

export default function CheckoutPage({
  params,
}: PageProps<"/thanh-toan/[slug]">) {
  return (
    <>
      <main className="mx-auto max-w-5xl space-y-7 px-6 py-10 sm:py-14">
        <Suspense fallback={<p role="status">Đang tải thông tin đặt hàng…</p>}>
          <CheckoutContent params={params} />
        </Suspense>
      </main>
      <LatestBlogPosts />
    </>
  );
}
