import Image from "next/image";
import Link from "next/link";
import { ProductPurchaseActions } from "@/features/cart/components/product-cart-actions";
import { formatPrice } from "@/features/products/format-price";
import type { Product } from "@/features/products/product.types";
import { available } from "../catalog";

export function ProductGrid({ products }: { products: readonly Product[] }) {
  if (products.length === 0) {
    return <p className="text-neutral-600">Hiện chưa có sản phẩm mở bán.</p>;
  }

  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:gap-6 xl:grid-cols-3">
      {products.map((product) => (
        <li
          key={product.slug}
          className="overflow-hidden rounded-sm border border-stone-200/80 bg-white shadow-[0_8px_30px_-22px_rgba(34,45,36,0.35)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_42px_-24px_rgba(34,45,36,0.35)]"
        >
          <article className="flex h-full flex-col">
            <Link
              href={`/san-pham/${product.slug}`}
              className="group block focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#191919]"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#eeeae1]">
                {product.image ? (
                  <Image
                    src={product.image}
                    unoptimized={product.image.startsWith("https://")}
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
                <span className="absolute left-4 top-4 rounded-sm bg-white/85 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-600 backdrop-blur-sm">
                  {product.variants.some(available)
                    ? product.brand || product.variants.length + " phiên bản"
                    : "Hết hàng"}
                </span>
              </div>
            </Link>
            <div className="flex min-h-[245px] flex-1 flex-col gap-3 p-5 sm:p-6">
              <Link
                href={`/san-pham/${product.slug}`}
                className="group rounded-sm focus-visible:outline-2 focus-visible:outline-[#191919]"
              >
                <h3 className="text-lg font-semibold tracking-tight text-[#191919] transition group-hover:text-[#b64200]">
                  {product.name}
                </h3>
                {product.summary && (
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-stone-600">
                    {product.summary}
                  </p>
                )}
              </Link>
              <div className="mt-auto flex items-center justify-between gap-4 border-t border-stone-100 pt-4">
                <p className="font-semibold tracking-tight text-[#191919]">
                  {product.variants.some((v) => v.price !== product.price)
                    ? "Từ "
                    : ""}
                  {product.price ? formatPrice(product.price) : "Liên hệ"}
                </p>
                <Link
                  href={`/san-pham/${product.slug}`}
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#b64200] hover:text-[#191919]"
                >
                  Xem chi tiết <span aria-hidden="true">→</span>
                </Link>
              </div>
              {product.options.length || product.variants.length !== 1 ? (
                <Link
                  href={`/san-pham/${product.slug}`}
                  className="block rounded-md bg-stone-900 py-3 text-center text-sm font-semibold text-white hover:bg-[#b64200]"
                >
                  Chọn phân loại
                </Link>
              ) : (
                <ProductPurchaseActions
                  compact
                  productSlug={product.slug}
                  variantId={product.variants[0].id}
                  stock={product.variants[0].stock}
                  disabled={!available(product.variants[0])}
                />
              )}
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}
