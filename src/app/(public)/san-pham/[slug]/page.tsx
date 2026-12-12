import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatPrice } from "@/features/products/format-price";
import { demoProducts, findDemoProduct } from "@/server/products/demo-products";

export function generateStaticParams() {
  return demoProducts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/san-pham/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = findDemoProduct(slug);

  return {
    title: product ? `${product.name} | Giá đỡ điện thoại` : "Sản phẩm",
  };
}

export default async function ProductPage({
  params,
}: PageProps<"/san-pham/[slug]">) {
  const { slug } = await params;
  const product = findDemoProduct(slug);

  if (!product) notFound();

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-6 py-10 sm:py-14">
      <Link
        className="text-sm font-medium text-blue-700 hover:underline"
        href="/san-pham"
      >
        Tất cả sản phẩm
      </Link>
      <div className="grid items-start gap-8 md:grid-cols-2">
        <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-stone-100">
          <Image
            src={product.image}
            alt={product.imageAlt}
            fill
            sizes="(min-width: 1024px) 470px, (min-width: 768px) 45vw, 90vw"
            className="object-cover"
          />
        </div>
        <div className="space-y-5">
          <h1 className="text-3xl font-semibold sm:text-4xl">{product.name}</h1>
          <p className="text-2xl font-semibold">{formatPrice(product.price)}</p>
          <p className="leading-relaxed text-neutral-700">
            {product.description}
          </p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-neutral-700">
            {product.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
          <Link
            className="inline-flex rounded-lg bg-blue-700 px-5 py-3 font-medium text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
            href={`/thanh-toan/${product.slug}`}
          >
            Mua hàng
          </Link>
        </div>
      </div>
    </main>
  );
}
