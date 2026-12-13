import Link from "next/link";
import type { ProductCategory } from "@/features/products/product.types";

export function ProductCategoryNav({
  activeSlug,
  categories,
}: {
  activeSlug?: string;
  categories: readonly ProductCategory[];
}) {
  const activeCategory = categories.some(
    (category) => category.slug === activeSlug,
  )
    ? activeSlug
    : undefined;

  return (
    <nav aria-label="Danh mục sản phẩm" className="flex flex-wrap gap-2">
      <Link
        aria-current={!activeCategory ? "page" : undefined}
        className={
          !activeCategory
            ? "rounded-full bg-[#29372f] px-4 py-2.5 text-sm font-medium text-white"
            : "rounded-full border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-stone-600 transition hover:border-[#29372f] hover:text-[#29372f]"
        }
        href="/san-pham"
      >
        Tất cả
      </Link>
      {categories.map((category) => (
        <Link
          key={category.slug}
          aria-current={activeCategory === category.slug ? "page" : undefined}
          className={
            activeCategory === category.slug
              ? "rounded-full bg-[#29372f] px-4 py-2.5 text-sm font-medium text-white"
              : "rounded-full border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-stone-600 transition hover:border-[#29372f] hover:text-[#29372f]"
          }
          href={`/san-pham?danh-muc=${category.slug}`}
        >
          {category.name}
        </Link>
      ))}
    </nav>
  );
}
