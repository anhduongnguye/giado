import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckoutForm } from "@/features/checkout/components/checkout-form";
import { demoProducts, findDemoProduct } from "@/server/products/demo-products";

export const metadata: Metadata = { title: "Đặt hàng | Giá đỡ điện thoại" };

export function generateStaticParams() {
  return demoProducts.map(({ slug }) => ({ slug }));
}

export default async function CheckoutPage({
  params,
}: PageProps<"/thanh-toan/[slug]">) {
  const { slug } = await params;
  const product = findDemoProduct(slug);

  if (!product) notFound();

  return (
    <main className="mx-auto max-w-5xl space-y-7 px-6 py-10 sm:py-14">
      <Link
        className="text-sm font-medium text-blue-700 hover:underline"
        href={`/san-pham/${product.slug}`}
      >
        Quay lại sản phẩm
      </Link>
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold sm:text-4xl">Đặt hàng</h1>
        <p className="text-neutral-600">
          Bạn có thể dùng thông tin mẫu để thử đặt hàng.
        </p>
      </header>
      <CheckoutForm
        product={{
          slug: product.slug,
          name: product.name,
          price: product.price,
        }}
      />
    </main>
  );
}
