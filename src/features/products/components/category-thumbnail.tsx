import Image from "next/image";
import type { ProductCategory } from "../product.types";
import { CategoryArt } from "./category-art";

export function CategoryThumbnail({
  category,
  className,
}: {
  category: ProductCategory;
  className: string;
}) {
  return (
    <div
      className={`relative flex shrink-0 items-center overflow-hidden bg-linear-to-b from-[#fffbf4] to-[#faeddc] ${className}`}
    >
      {category.thumbnail ? (
        <Image
          src={category.thumbnail}
          alt=""
          fill
          unoptimized
          className="object-cover motion-safe:transition-transform motion-safe:group-hover:scale-105"
        />
      ) : (
        <CategoryArt slug={category.slug} />
      )}
    </div>
  );
}
