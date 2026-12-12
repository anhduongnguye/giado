import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/features/products/format-price";
import type { DemoProduct } from "@/server/products/demo-products";

export function ProductGrid({
  products,
}: {
  products: readonly DemoProduct[];
}) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2">
      {products.map((product) => (
        <li
          key={product.slug}
          className="overflow-hidden rounded-2xl border border-neutral-200"
        >
          <Link
            href={`/san-pham/${product.slug}`}
            className="group block h-full focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-blue-700"
          >
            <div className="relative aspect-4/3 bg-stone-100">
              <Image
                src={product.image}
                alt={product.imageAlt}
                fill
                sizes="(min-width: 1024px) 470px, (min-width: 640px) 45vw, 90vw"
                className="object-cover"
              />
            </div>
            <div className="space-y-2 p-5">
              <p className="text-lg font-semibold group-hover:text-blue-700">
                {product.name}
              </p>
              <p className="text-sm text-neutral-600">{product.summary}</p>
              <p className="font-semibold">{formatPrice(product.price)}</p>
              <span className="inline-block text-sm font-medium text-blue-700">
                Xem chi tiết
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
