import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
import type { ProductCategory } from "@/features/products/product.types";
import { CategoryArt } from "./category-art";

export function ProductCategoryGrid({
  categories,
}: {
  categories: readonly ProductCategory[];
}) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-6 lg:grid-cols-4">
      {categories.map((category) => (
        <li key={category.slug}>
          <Link
            className="group block h-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#970000]"
            href={`/san-pham?danh-muc=${category.slug}`}
          >
            <div className="bg-linear-to-b from-[#fffbf4] to-[#faeddc] py-3 sm:py-6">
              <CategoryArt slug={category.slug} />
            </div>
            <div className="flex items-start justify-between gap-2 pt-3 sm:pt-4">
              <h3 className="text-balance text-sm font-bold leading-snug tracking-tight text-stone-900 transition-colors group-hover:text-[#970000] sm:text-lg">
                {category.name.replaceAll(" - ", "\u00a0– ")}
              </h3>
              <FiArrowUpRight
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-[#970000] motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 sm:size-5"
              />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
