import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArticleContent } from "@/features/blog/components/article-content";
import { ProductGrid } from "@/features/products/components/product-grid";
import { ProductPicker } from "@/features/products/components/product-picker";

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
      <ProductPicker
        key={product.slug}
        product={product}
        category={category?.name ?? "Sản phẩm"}
      />
      {product.specifications.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-semibold">Thông số kỹ thuật</h2>
          <dl className="divide-y divide-stone-200 rounded-xl bg-stone-50 px-5">
            {product.specifications.map((spec) => (
              <div
                key={spec.name}
                className="grid grid-cols-2 gap-4 py-3 text-sm"
              >
                <dt className="text-stone-500">{spec.name}</dt>
                <dd>{spec.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      {(product.content || product.description) && (
        <section className="mt-12">
          <h2 className="text-xl font-semibold">Mô tả sản phẩm</h2>
          {product.content ? (
            <ArticleContent doc={product.content} />
          ) : (
            <p className="mt-4 whitespace-pre-line">{product.description}</p>
          )}
        </section>
      )}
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
