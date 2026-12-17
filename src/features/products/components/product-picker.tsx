"use client";
import Image from "next/image";
import { useState } from "react";
import { ProductPurchaseActions } from "@/features/cart/components/product-cart-actions";
import { available } from "../catalog";
import { formatPrice } from "../format-price";
import type { Product } from "../product.types";

export function ProductPicker({
  product,
  category,
}: {
  product: Product;
  category: string;
}) {
  const variants = product.variants;
  const [chosen, choose] = useState(
    (variants.find(available) ?? variants[0])?.id,
  );
  const selected = variants.find((v) => v.id === chosen) ?? variants[0];
  const [photo, setPhoto] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const images = Array.from(
    new Map(
      [
        ...(selected?.image
          ? [{ image: selected.image, alt: product.name }]
          : []),
        ...product.gallery.filter((g) => g.variant_id === selected?.id),
        ...(product.image
          ? [{ image: product.image, alt: product.imageAlt }]
          : []),
        ...product.gallery.filter((g) => !g.variant_id),
      ].map((g) => [g.image, g]),
    ).values(),
  );
  const shown = images[photo] ?? images[0];
  const max = Math.min(99, selected?.stock ?? 99);
  const sale = selected?.compare_at_price;
  return (
    <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
      <div className="min-w-0">
        <div className="relative grid aspect-square place-items-center overflow-hidden rounded-2xl bg-stone-100 text-sm text-stone-500">
          {shown ? (
            <Image
              fill
              unoptimized={shown.image.startsWith("https://")}
              src={shown.image}
              alt={shown.alt || product.name}
              sizes="(min-width:1024px) 500px,95vw"
              priority
              className="object-contain"
            />
          ) : (
            "Đang cập nhật ảnh"
          )}
        </div>
        {images.length > 1 && (
          <div className="mt-3 flex gap-2 overflow-x-auto py-1">
            {images.map((g, i) => (
              <button
                key={g.image}
                type="button"
                onClick={() => setPhoto(i)}
                aria-label={g.alt || `Ảnh ${i + 1}`}
                aria-pressed={photo === i}
                className="relative size-16 shrink-0 overflow-hidden rounded-lg border-2 border-transparent aria-pressed:border-[#ad3708]"
              >
                <Image
                  fill
                  src={g.image}
                  alt=""
                  unoptimized
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="min-w-0 space-y-5">
        <p className="text-xs font-bold uppercase tracking-widest text-stone-500">
          {[product.brand, category].filter(Boolean).join(" · ")}
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
          {product.name}
        </h1>
        <div className="flex flex-wrap items-center gap-3">
          <strong className="text-3xl text-[#a12f04]">
            {selected?.price ? formatPrice(selected.price) : "Tạm ngừng bán"}
          </strong>
          {sale && selected && (
            <>
              <del className="text-stone-500">{formatPrice(sale)}</del>
              <span className="rounded bg-orange-100 px-2 py-1 text-sm font-semibold text-orange-900">
                −{Math.round((100 * (sale - selected.price)) / sale)}%
              </span>
            </>
          )}
        </div>
        {product.summary && (
          <p className="text-sm leading-6 text-stone-600">{product.summary}</p>
        )}
        {product.options.map((group, groupIndex) => (
          <fieldset key={group.name}>
            <legend className="mb-2 text-sm font-semibold">{group.name}</legend>
            <div className="flex flex-wrap gap-2">
              {group.values.map((value) => {
                const matching = variants.filter(
                  (v) =>
                    v.options[group.name] === value.name &&
                    product.options
                      .slice(0, groupIndex)
                      .every(
                        (prev) =>
                          v.options[prev.name] === selected?.options[prev.name],
                      ),
                );
                const exact = matching.find((v) =>
                  product.options.every(
                    (other) =>
                      other.name === group.name ||
                      v.options[other.name] === selected?.options[other.name],
                  ),
                );
                const next =
                  exact && available(exact) ? exact : matching.find(available);
                return (
                  <button
                    key={value.name}
                    type="button"
                    disabled={!next}
                    aria-pressed={selected?.options[group.name] === value.name}
                    onClick={() => {
                      if (next) {
                        choose(next.id);
                        setPhoto(0);
                        setQuantity(1);
                      }
                    }}
                    className="flex items-center gap-2 rounded-lg border border-stone-300 px-4 py-2.5 text-sm font-medium aria-pressed:border-[#aa3708] aria-pressed:bg-orange-50 aria-pressed:text-[#aa3708] disabled:line-through disabled:opacity-45"
                  >
                    {value.color && (
                      <span
                        className="size-4 rounded-full border border-black/15"
                        style={{ backgroundColor: value.color }}
                      />
                    )}
                    {value.name}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}
        <div
          aria-live="polite"
          className="space-y-2 border-t border-stone-200 pt-4 text-sm"
        >
          {selected && (
            <p className="break-all text-xs text-stone-500">
              SKU · {selected.sku}
            </p>
          )}
          <p
            className={
              selected && available(selected)
                ? "font-medium text-emerald-700"
                : "text-red-700"
            }
          >
            {!selected || !available(selected)
              ? "Hết hàng"
              : selected.stock === null
                ? "Còn hàng"
                : `Còn ${selected.stock} sản phẩm`}
          </p>
          {selected && available(selected) && (
            <div className="flex items-center gap-4 pt-2">
              Số lượng
              <div className="inline-flex items-center rounded-lg border border-stone-300">
                <button
                  type="button"
                  className="size-10 disabled:opacity-30"
                  disabled={quantity <= 1}
                  aria-label="Giảm số lượng"
                  onClick={() => setQuantity(quantity - 1)}
                >
                  −
                </button>
                <span className="w-9 text-center">{quantity}</span>
                <button
                  type="button"
                  className="size-10 disabled:opacity-30"
                  disabled={quantity >= max}
                  aria-label="Tăng số lượng"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  +
                </button>
              </div>
              {quantity > 1 && formatPrice(quantity * selected.price)}
            </div>
          )}
          {selected && (
            <ProductPurchaseActions
              productSlug={product.slug}
              variantId={selected.id}
              quantity={quantity}
              stock={selected.stock}
              disabled={!available(selected) || quantity > max}
            />
          )}
        </div>
        <div className="space-y-1 text-sm text-stone-600">
          {product.warranty > 0 && <p>Bảo hành {product.warranty} tháng</p>}
          {!!selected?.weight && <p>Khối lượng {selected.weight} g</p>}
          {product.features.map((f) => (
            <p key={f}>✓ {f}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
