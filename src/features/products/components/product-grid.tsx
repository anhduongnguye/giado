import Image from "next/image";
import Link from "next/link";
import { AddToCartButton } from "@/features/cart/components/product-cart-actions";
import { formatPrice } from "@/features/products/format-price";
import type { Product } from "@/features/products/product.types";

export function ProductGrid({ products }: { products: readonly Product[] }) {
  if (products.length === 0) {
    return <p className="text-neutral-600">Hiện chưa có sản phẩm mở bán.</p>;
  }

  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:gap-6 xl:grid-cols-3">
      {products.map((product) => (
        <li
          key={product.slug}
          className="overflow-hidden rounded-[1.6rem] border border-stone-200/80 bg-white shadow-[0_8px_30px_-22px_rgba(34,45,36,0.35)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_42px_-24px_rgba(34,45,36,0.35)]"
        >
          <article className="flex h-full flex-col">
            <Link
              href={`/san-pham/${product.slug}`}
              className="group block focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#29372f]"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#eeeae1]">
                {product.image ? (
                  <Image
                    src={product.image}
                    alt={product.imageAlt}
                    fill
                    sizes="(min-width: 1280px) 390px, (min-width: 640px) 45vw, 90vw"
                    className="object-cover transition duration-500 group-hover:scale-[1.04]"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,#f7f3ec_0%,#ded8ca_75%)]"
                  />
                )}
                <span className="absolute left-4 top-4 rounded-full bg-white/85 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-600 backdrop-blur-sm">
                  Ảnh minh họa
                </span>
              </div>
            </Link>
            <div className="flex min-h-[245px] flex-1 flex-col gap-3 p-5 sm:p-6">
              <Link
                href={`/san-pham/${product.slug}`}
                className="group rounded-sm focus-visible:outline-2 focus-visible:outline-[#29372f]"
              >
                <h3 className="text-lg font-semibold tracking-tight text-[#29372f] transition group-hover:text-[#657a67]">
                  {product.name}
                </h3>
                {product.summary && (
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-stone-600">
                    {product.summary}
                  </p>
                )}
              </Link>
              <div className="mt-auto flex items-center justify-between gap-4 border-t border-stone-100 pt-4">
                <p className="font-semibold tracking-tight text-[#29372f]">
                  {formatPrice(product.price)}
                </p>
                <Link
                  href={`/san-pham/${product.slug}`}
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#657a67] hover:text-[#29372f]"
                >
                  Xem chi tiết <span aria-hidden="true">→</span>
                </Link>
              </div>
              <AddToCartButton
                productSlug={product.slug}
                className="min-h-11 w-full rounded-full border border-[#29372f] px-4 py-2 text-sm font-semibold text-[#29372f] transition hover:bg-[#edf1eb] disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}
