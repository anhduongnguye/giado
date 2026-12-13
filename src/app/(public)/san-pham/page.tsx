import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { LatestBlogPosts } from "@/features/blog/components/latest-blog-posts";
import { ProductCategoryNav } from "@/features/products/components/product-category-nav";
import { ProductResults } from "@/features/products/components/product-results";
import { isProductCategorySlug } from "@/features/products/product-categories";
import type { ProductCategory } from "@/features/products/product.types";
import {
  findProductCategoryBySlug,
  listActiveProductCategories,
} from "@/server/products/product-categories.repository";
import { listActiveProductsPage } from "@/server/products/products.repository";

const PRODUCTS_PER_PAGE = 12;
const DEFAULT_DESCRIPTION =
  "Khám phá các mẫu giá đỡ điện thoại, iPad, xe máy, ô tô và gậy chụp hình.";

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function productsPageHref(page: number, category?: string) {
  const search = new URLSearchParams();
  if (category) search.set("danh-muc", category);
  if (page > 1) search.set("page", String(page));
  const query = search.toString();
  return query ? `/san-pham?${query}` : "/san-pham";
}

export async function generateMetadata({
  searchParams,
}: Pick<PageProps<"/san-pham">, "searchParams">): Promise<Metadata> {
  const params = await searchParams;
  const rawCategory = firstValue(params["danh-muc"] ?? params.category);
  const foundCategory = isProductCategorySlug(rawCategory)
    ? await findProductCategoryBySlug(rawCategory)
    : null;
  const category = foundCategory?.isActive ? foundCategory : undefined;
  const rawPage = firstValue(params.page);
  const pageNumber = rawPage ? Number(rawPage) : 1;
  const page =
    Number.isSafeInteger(pageNumber) && pageNumber > 1 ? pageNumber : 1;

  return {
    title: category
      ? `${category.name} | Giá đỡ điện thoại`
      : "Sản phẩm | Giá đỡ điện thoại",
    description: category?.description ?? DEFAULT_DESCRIPTION,
    alternates: {
      canonical: productsPageHref(page, category?.slug),
    },
  };
}

async function Catalog({
  searchParams,
  category,
}: {
  searchParams: PageProps<"/san-pham">["searchParams"];
  category?: string;
}) {
  await connection();
  const { page: rawPage } = await searchParams;
  const pageValue = firstValue(rawPage);
  const parsedPage = pageValue ? Number(pageValue) : 1;
  const requestedPage =
    Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const { products, total } = await listActiveProductsPage(
    requestedPage,
    PRODUCTS_PER_PAGE,
    category,
  );
  const totalPages = Math.max(1, Math.ceil(total / PRODUCTS_PER_PAGE));

  if (requestedPage > totalPages) {
    redirect(productsPageHref(totalPages, category));
  }

  const categories = await listActiveProductCategories();

  return (
    <div className="space-y-7">
      <ProductCategoryNav activeSlug={category} categories={categories} />
      <ProductResults
        products={products}
        total={total}
        page={requestedPage}
        baseHref={productsPageHref(1, category)}
      />
    </div>
  );
}

export default async function ProductsPage({
  searchParams,
}: PageProps<"/san-pham">) {
  const params = await searchParams;
  const selectedCategory = firstValue(params["danh-muc"]);
  const legacyCategory = firstValue(params.category);
  let category: ProductCategory | undefined;

  if (selectedCategory) {
    if (!isProductCategorySlug(selectedCategory)) redirect("/san-pham");
    const foundCategory = await findProductCategoryBySlug(selectedCategory);
    if (!foundCategory?.isActive) redirect("/san-pham");
    category = foundCategory;
  } else if (legacyCategory) {
    if (!isProductCategorySlug(legacyCategory)) redirect("/san-pham");
    const pageValue = firstValue(params.page);
    const parsedPage = pageValue ? Number(pageValue) : 1;
    const page =
      Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
    const foundCategory = await findProductCategoryBySlug(legacyCategory);
    if (!foundCategory?.isActive) redirect("/san-pham");
    redirect(productsPageHref(page, foundCategory.slug));
  }

  const heading = category ? category.name : "Tất cả sản phẩm";
  const description = category
    ? category.description
    : "Chọn một danh mục để xem sản phẩm phù hợp, hoặc xem toàn bộ sản phẩm trong cửa hàng.";

  return (
    <>
      <main className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
        <Link
          className="inline-flex items-center gap-2 text-sm font-medium text-stone-500 transition hover:text-[#29372f]"
          href="/"
        >
          <span aria-hidden="true">←</span> Trang chủ
        </Link>
        <section aria-labelledby="products" className="mt-9 space-y-7 sm:mt-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#738171]">
              {category ? "Danh mục sản phẩm" : "Danh mục cửa hàng"}
            </p>
            <h1
              id="products"
              className="mt-2 text-4xl font-semibold tracking-[-0.035em] text-[#29372f] sm:text-5xl"
            >
              {heading}
            </h1>
            <p className="mt-4 text-base leading-7 text-stone-600">
              {description}
            </p>
          </div>
          <Suspense
            fallback={
              <p className="py-10 text-sm text-stone-500" role="status">
                Đang tải sản phẩm…
              </p>
            }
          >
            <Catalog searchParams={searchParams} category={category?.slug} />
          </Suspense>
        </section>
      </main>
      <LatestBlogPosts />
    </>
  );
}
