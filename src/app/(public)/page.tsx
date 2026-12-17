import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { LatestBlogPosts } from "@/features/blog/components/latest-blog-posts";
import { ProductCategoryGrid } from "@/features/products/components/product-category-grid";
import { ProductGrid } from "@/features/products/components/product-grid";
import { StoreBanner } from "@/features/store/components/store-banner";
import { StorefrontScroll } from "@/features/store/components/storefront-scroll";
import { listActiveProductCategories } from "@/server/products/product-categories.repository";
import { listActiveProducts } from "@/server/products/products.repository";
import { activeBanners } from "@/server/store/banners.repository";
import { getStoreContacts } from "@/server/store/store.service";
import "@fontsource/be-vietnam-pro/800.css";

async function StorefrontContent() {
  await connection();
  const categories = await listActiveProductCategories();
  const [featuredProducts, hotProductsByCategory] = await Promise.all([
    listActiveProducts(3, "oldest"),
    Promise.all(
      categories
        .slice(1)
        .map((category) => listActiveProducts(1, "newest", category.slug)),
    ),
  ]);
  const hotProducts = hotProductsByCategory.flat();
  return (
    <>
      <StorefrontScroll />
      {categories.length > 0 && (
        <section
          aria-labelledby="product-categories"
          className="space-y-6 font-['Be_Vietnam_Pro',sans-serif] sm:space-y-9"
        >
          <h2
            id="product-categories"
            className="flex scroll-mt-24 items-center justify-center gap-3 text-center text-[clamp(1.1rem,4vw,2rem)] font-extrabold tracking-tight uppercase text-[#970000] before:h-px before:flex-1 before:bg-linear-to-r before:from-transparent before:to-[#970000]/35 after:h-px after:flex-1 after:bg-linear-to-l after:from-transparent after:to-[#970000]/35 sm:gap-6 lg:scroll-mt-40"
          >
            Danh mục sản phẩm
          </h2>
          <ProductCategoryGrid categories={categories} />
        </section>
      )}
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

async function Banner() {
  await connection();
  const [contacts, slides] = await Promise.all([
    getStoreContacts().catch(() => null),
    activeBanners().catch(() => []),
  ]);
  return <StoreBanner contacts={contacts} slides={slides} />;
}

export default function Home() {
  return (
    <>
      <Suspense
        fallback={
          <div className="h-[500px] md:h-[700px] lg:h-[800px] bg-stone-100" />
        }
      >
        <Banner />
      </Suspense>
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
