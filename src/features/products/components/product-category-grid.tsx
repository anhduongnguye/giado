import Link from "next/link";
import type { ProductCategory } from "@/features/products/product.types";

type ProductCategoryCard = ProductCategory & { productCount: number };

export function ProductCategoryGrid({
  categories,
}: {
  categories: readonly ProductCategoryCard[];
}) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {categories.map((category, index) => (
        <li key={category.slug}>
          <Link
            className="group flex h-full flex-col rounded-[1.5rem] border border-stone-200/80 bg-white p-5 shadow-[0_8px_30px_-22px_rgba(34,45,36,0.35)] transition duration-300 hover:-translate-y-1 hover:border-[#cbd4c8] hover:shadow-[0_18px_42px_-24px_rgba(34,45,36,0.35)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#29372f]"
            href={`/san-pham?danh-muc=${category.slug}`}
          >
            <div className="flex items-start justify-between gap-4">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-[#edf1eb] text-sm font-semibold tracking-wide text-[#526b57] transition group-hover:bg-[#29372f] group-hover:text-white">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="text-xs font-medium text-stone-400">
                {category.label}
              </span>
            </div>
            <h3 className="mt-7 text-lg font-semibold leading-snug tracking-tight text-[#29372f]">
              {category.name}
            </h3>
            <p className="mt-2 min-h-12 text-sm leading-6 text-stone-600">
              {category.description}
            </p>
            <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4">
              <span className="text-xs font-medium text-stone-500">
                {category.productCount} sản phẩm
              </span>
              <span className="flex size-9 items-center justify-center rounded-full bg-stone-100 text-[#526b57] transition group-hover:translate-x-1 group-hover:bg-[#29372f] group-hover:text-white">
                <span aria-hidden="true">→</span>
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
