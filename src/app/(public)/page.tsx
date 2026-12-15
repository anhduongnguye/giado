import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { LatestBlogPosts } from "@/features/blog/components/latest-blog-posts";
import { ProductCategoryGrid } from "@/features/products/components/product-category-grid";
import { ProductGrid } from "@/features/products/components/product-grid";
import { StoreBanner } from "@/features/store/components/store-banner";
import { listActiveProductCategories } from "@/server/products/product-categories.repository";
import {
  countActiveProductsByCategory,
  listActiveProducts,
} from "@/server/products/products.repository";
import "@fontsource/be-vietnam-pro/800.css";

async function StorefrontContent() {
  await connection();
  const [categoryCounts, categories] = await Promise.all([
    countActiveProductsByCategory(),
    listActiveProductCategories(),
  ]);
  const [featuredProducts, hotProductsByCategory] = await Promise.all([
    categories[0]
      ? listActiveProducts(3, "oldest", categories[0].slug)
      : Promise.resolve([]),
    Promise.all(
      categories
        .slice(1)
        .map((category) => listActiveProducts(1, "newest", category.slug)),
    ),
  ]);
  const hotProducts = hotProductsByCategory.flat();
  const categoriesWithCounts = categories.map((category) => ({
    ...category,
    productCount: categoryCounts[category.slug] ?? 0,
  }));

  return (
    <>
      <section aria-labelledby="product-categories" className="space-y-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#bd4800]">
            Tìm theo nhu cầu
          </p>
          <h2
            id="product-categories"
            className="mt-3 scroll-mt-40 text-2xl font-extrabold tracking-tight text-neutral-900 uppercase sm:text-4xl"
          >
            Danh mục sản phẩm
          </h2>
          <p className="mt-3 text-sm leading-6 text-stone-600">
            Chọn danh mục để xem các sản phẩm phù hợp.
          </p>
        </div>
        <ProductCategoryGrid categories={categoriesWithCounts} />
      </section>
      <section aria-labelledby="featured-products" className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#bd4800]">
              Lựa chọn dành cho bạn
            </p>
            <h2
              id="featured-products"
              className="mt-3 scroll-mt-40 text-2xl font-extrabold tracking-tight text-neutral-900 uppercase sm:text-4xl"
            >
              Sản phẩm nổi bật
            </h2>
          </div>
          <Link
            className="inline-flex items-center gap-2 bg-neutral-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#29372f]"
            href="/san-pham"
          >
            Xem tất cả sản phẩm <span aria-hidden="true">→</span>
          </Link>
        </div>
        <ProductGrid products={featuredProducts} />
      </section>
      {hotProducts.length > 0 && (
        <section aria-labelledby="hot-products" className="space-y-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#bd4800]">
              Khám phá thêm
            </p>
            <h2
              id="hot-products"
              className="mt-3 scroll-mt-40 text-2xl font-extrabold tracking-tight text-neutral-900 uppercase sm:text-4xl"
            >
              Gợi ý khác
            </h2>
          </div>
          <ProductGrid products={hotProducts} />
        </section>
      )}
    </>
  );
}

export default function Home() {
  return (
    <>
      <StoreBanner facebook={process.env.MAKI_FACEBOOK_URL?.trim()} />
      <main>
        <div className="mx-auto max-w-7xl space-y-12 px-5 py-8 sm:space-y-16 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
          <Suspense
            fallback={
              <div className="space-y-8" role="status">
                <div className="h-[360px] animate-pulse rounded-[2rem] bg-stone-200 sm:h-[440px]" />
                <p className="text-sm text-stone-500">Đang tải cửa hàng…</p>
              </div>
            }
          >
            <StorefrontContent />
          </Suspense>
        </div>
      </main>
      <LatestBlogPosts />
    </>
  );
}
