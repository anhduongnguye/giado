import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { formatPrice } from "@/features/products/format-price";
import { ProductGrid } from "@/features/products/components/product-grid";
import { findProductCategoryBySlug } from "@/server/products/product-categories.repository";
import {
  findActiveProduct,
  listActiveProducts,
} from "@/server/products/products.repository";

export async function generateMetadata({
  params,
}: PageProps<"/san-pham/[slug]">): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const product = await findActiveProduct(slug);

  return {
    title: product ? `${product.name} | Giá đỡ điện thoại` : "Sản phẩm",
  };
}

async function ProductContent({
  params,
}: Pick<PageProps<"/san-pham/[slug]">, "params">) {
  await connection();
  const { slug } = await params;
  const product = await findActiveProduct(slug);

  if (!product) notFound();
  const relatedProducts = (
    await listActiveProducts(4, "newest", product.category)
  )
    .filter((item) => item.slug !== product.slug)
    .slice(0, 3);
  const category = await findProductCategoryBySlug(product.category);

  return (
    <>
      <div
        className={
          product.image
            ? "grid items-center gap-7 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12"
            : "max-w-2xl"
        }
      >
        {product.image && (
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-[#eeeae1] shadow-sm">
            <Image
              src={product.image}
              alt={product.imageAlt}
              fill
              priority
              sizes="(min-width: 1024px) 56vw, 94vw"
              className="object-cover"
            />
            <span className="absolute left-5 top-5 rounded-full bg-white/85 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-600 backdrop-blur-sm">
              Ảnh minh họa
            </span>
          </div>
        )}
        <div className="rounded-[2rem] border border-stone-200/80 bg-white p-6 shadow-[0_12px_40px_-30px_rgba(34,45,36,0.35)] sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#738171]">
            {category?.name ?? "Sản phẩm"}
          </p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.035em] text-[#29372f] sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-5 text-2xl font-semibold tracking-tight text-[#29372f]">
            {formatPrice(product.price)}
          </p>
          <p className="mt-5 leading-7 text-stone-600">{product.description}</p>
          <ul className="mt-6 space-y-3 border-t border-stone-100 pt-5 text-sm text-stone-700">
            {product.features.map((feature) => (
              <li key={feature} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#edf1eb] text-xs font-semibold text-[#526b57]"
                >
                  ✓
                </span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
          <Link
            className="mt-8 inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#29372f] px-6 py-4 font-medium text-white transition hover:bg-[#3c5145] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#29372f]"
            href={`/thanh-toan/${product.slug}`}
          >
            Mua hàng <span aria-hidden="true">↗</span>
          </Link>
          <p className="mt-3 text-center text-xs leading-5 text-stone-500">
            Ảnh hiện tại chỉ mang tính minh họa và có thể được thay thế.
          </p>
        </div>
      </div>
      {relatedProducts.length > 0 && (
        <section aria-labelledby="related-products" className="mt-16 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#738171]">
              Cùng danh mục
            </p>
            <h2
              id="related-products"
              className="mt-2 text-2xl font-semibold tracking-tight text-[#29372f] sm:text-3xl"
            >
              Sản phẩm tương tự
            </h2>
          </div>
          <ProductGrid products={relatedProducts} />
        </section>
      )}
    </>
  );
}

export default function ProductPage({ params }: PageProps<"/san-pham/[slug]">) {
  return (
    <main className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
      <Link
        className="inline-flex items-center gap-2 text-sm font-medium text-stone-500 transition hover:text-[#29372f]"
        href="/san-pham"
      >
        <span aria-hidden="true">←</span> Tất cả sản phẩm
      </Link>
      <div className="mt-7 sm:mt-9">
        <Suspense
          fallback={
            <p className="py-10 text-sm text-stone-500" role="status">
              Đang tải sản phẩm…
            </p>
          }
        >
          <ProductContent params={params} />
        </Suspense>
      </div>
    </main>
  );
}
