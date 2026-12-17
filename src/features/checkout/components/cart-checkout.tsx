"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { MAX_CART_ITEM_QUANTITY, useCart } from "@/features/cart/cart-provider";
import {
  MAX_ORDER_ITEM_COUNT,
  type OrderConfirmation,
  type OrderResponse,
} from "@/features/checkout/order.types";
import { cartKey, variantLabel } from "@/features/products/catalog";
import { formatPrice } from "@/features/products/format-price";
import type { Product } from "@/features/products/product.types";

const fieldClassName =
  "mt-2 block w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm focus:border-[#29372f] focus:outline-2 focus:outline-[#29372f]";
const buttonClassName =
  "inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#29372f] px-6 py-3 font-semibold text-white transition hover:bg-[#3c5145] disabled:cursor-not-allowed disabled:opacity-50";

type ProductLookupResponse = { data: Product[] } | { message: string };

const statusLabel = {
  pending: "Mới tiếp nhận",
  confirmed: "Đã xác nhận",
  shipping: "Đang giao",
  completed: "Đã hoàn tất",
  cancelled: "Đã hủy",
} as const;

export function CartCheckout() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const buyNowSlug = searchParams.get("mua-ngay");
  const {
    items,
    hydrated,
    cartCount,
    ensureItem,
    setQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [productLoadError, setProductLoadError] = useState("");
  const [refreshProducts, setRefreshProducts] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<OrderConfirmation | null>(null);
  const requestId = useRef<string | null>(null);
  const handledBuyNowSlug = useRef<string | null>(null);
  const itemSlugs = Array.from(
    new Set(items.map((item) => item.itemKey.split(":")[0])),
  )
    .sort()
    .join(",");

  useEffect(() => {
    if (!hydrated || !buyNowSlug || handledBuyNowSlug.current === buyNowSlug) {
      return;
    }
    handledBuyNowSlug.current = buyNowSlug;
    ensureItem(buyNowSlug);
    router.replace("/dat-hang", { scroll: false });
  }, [buyNowSlug, ensureItem, hydrated, router]);

  useEffect(() => {
    void refreshProducts;
    if (!hydrated) return;
    if (!itemSlugs) {
      setProducts([]);
      setProductLoadError("");
      setIsLoadingProducts(false);
      return;
    }

    let cancelled = false;
    setIsLoadingProducts(true);
    setProductLoadError("");

    fetch(`/api/v1/public/products?slugs=${encodeURIComponent(itemSlugs)}`, {
      cache: "no-store",
    })
      .then(async (response) => {
        const result = (await response.json()) as ProductLookupResponse;
        if (!response.ok || !("data" in result)) {
          throw new Error(
            "message" in result
              ? result.message
              : "Chưa thể tải giá sản phẩm. Vui lòng thử lại.",
          );
        }
        if (!cancelled) setProducts(result.data);
      })
      .catch((loadError: unknown) => {
        if (cancelled) return;
        setProductLoadError(
          loadError instanceof Error
            ? loadError.message
            : "Chưa thể tải giá sản phẩm. Vui lòng thử lại.",
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoadingProducts(false);
      });

    return () => {
      cancelled = true;
    };
  }, [hydrated, itemSlugs, refreshProducts]);

  const productByKey = useMemo(() => {
    const map = new Map<
      string,
      Product & { stock: number | null; variantId: string; label: string }
    >();
    for (const product of products) {
      for (const variant of product.variants) {
        const line = {
          ...product,
          price: variant.price,
          image: variant.image ?? product.image,
          stock: variant.stock,
          variantId: variant.id,
          label: variantLabel(variant.options),
        };
        map.set(cartKey(product.slug, variant.id), line);
        if (!line.label) map.set(product.slug, line);
      }
    }
    return map;
  }, [products]);
  const subtotal = items.reduce((sum, item) => {
    const product = productByKey.get(item.itemKey);
    return product ? sum + product.price * item.quantity : sum;
  }, 0);
  const unavailableItems = items.filter((item) => {
    const product = productByKey.get(item.itemKey);
    return (
      !product ||
      product.price < 1 ||
      (product.stock !== null && item.quantity > product.stock)
    );
  });

  function changeItemQuantity(productSlug: string, quantity: number) {
    requestId.current = null;
    setQuantity(productSlug, quantity);
  }

  function deleteItem(productSlug: string) {
    requestId.current = null;
    removeItem(productSlug);
  }

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || items.length === 0 || unavailableItems.length > 0) {
      return;
    }

    const fields = new FormData(event.currentTarget);
    setIsSubmitting(true);
    setError("");

    try {
      requestId.current ??= crypto.randomUUID();
      const response = await fetch("/api/v1/public/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId: requestId.current,
          items: items.map((item) => ({
            slug: item.itemKey.split(":")[0],
            variantId: productByKey.get(item.itemKey)?.variantId,
            quantity: item.quantity,
            expectedUnitPrice: productByKey.get(item.itemKey)?.price,
          })),
          fullName: fields.get("fullName"),
          phone: fields.get("phone"),
          address: fields.get("address"),
          note: fields.get("note"),
        }),
      });
      const result: OrderResponse = await response.json();

      if (response.ok && "data" in result) {
        setOrder(result.data);
        clearCart();
        return;
      }

      setError(
        "message" in result
          ? result.message
          : "Chưa thể đặt hàng. Vui lòng thử lại.",
      );
      if (response.status === 409 || response.status === 404) {
        setRefreshProducts((value) => value + 1);
      }
    } catch {
      setError("Chưa thể kết nối để đặt hàng. Vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (order) {
    return (
      <section
        aria-labelledby="order-success-title"
        className="mx-auto max-w-2xl space-y-6 rounded-[2rem] border border-emerald-200 bg-emerald-50 p-6 sm:p-9"
        role="status"
      >
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-emerald-800">
            {statusLabel[order.status]}
          </p>
          <h1
            className="text-3xl font-semibold tracking-tight text-emerald-950"
            id="order-success-title"
          >
            Đặt hàng thành công
          </h1>
          <p className="text-sm leading-6 text-emerald-900">
            Cửa hàng đã nhận được đơn hàng và sẽ liên hệ bạn để xác nhận giao
            hàng.
          </p>
        </div>
        <dl className="grid gap-4 border-y border-emerald-200 py-5 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-emerald-800">Mã đơn hàng</dt>
            <dd className="mt-1 font-semibold text-emerald-950">
              {order.code}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-emerald-800">Trạng thái</dt>
            <dd className="mt-1 font-semibold text-emerald-950">
              {statusLabel[order.status]}
            </dd>
          </div>
        </dl>
        <ul className="space-y-3">
          {order.items.map((item) => (
            <li
              className="flex items-start justify-between gap-4 text-sm"
              key={item.variantId ?? item.productSlug}
            >
              <span>
                {item.productName} {variantLabel(item.options)} ×{" "}
                {item.quantity}
              </span>
              <span className="shrink-0 font-medium">
                {formatPrice(item.lineTotal)}
              </span>
            </li>
          ))}
        </ul>
        <p className="flex justify-between border-t border-emerald-200 pt-4 text-lg font-semibold text-emerald-950">
          <span>Tổng tiền hàng</span>
          <span>{formatPrice(order.total)}</span>
        </p>
        <Link
          className="inline-flex rounded-full border border-emerald-800 px-5 py-3 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-100"
          href="/san-pham"
        >
          Tiếp tục xem sản phẩm
        </Link>
      </section>
    );
  }

  if (!hydrated) {
    return (
      <p
        className="rounded-2xl bg-white p-6 text-sm text-stone-600"
        role="status"
      >
        Đang tải giỏ hàng…
      </p>
    );
  }

  if (items.length === 0) {
    return (
      <section className="rounded-[2rem] border border-stone-200 bg-white p-8 text-center sm:p-12">
        <p className="text-2xl font-semibold text-[#29372f]">
          Giỏ hàng đang trống
        </p>
        <p className="mt-2 text-sm text-stone-600">
          Chọn sản phẩm bạn muốn mua rồi quay lại đây để đặt hàng.
        </p>
        <Link
          className="mt-6 inline-flex min-h-12 items-center rounded-full bg-[#29372f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#3c5145]"
          href="/san-pham"
        >
          Xem sản phẩm
        </Link>
      </section>
    );
  }

  return (
    <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.1fr)_minmax(20rem,0.9fr)]">
      <section className="space-y-5 rounded-[2rem] border border-stone-200 bg-white p-5 sm:p-7">
        <header className="space-y-1">
          <h2 className="text-xl font-semibold text-[#29372f]">
            Giỏ hàng ({cartCount} sản phẩm)
          </h2>
          <p className="text-sm text-stone-600">
            Kiểm tra sản phẩm và số lượng trước khi đặt.
          </p>
        </header>

        {isLoadingProducts && (
          <p className="text-sm text-stone-500" role="status">
            Đang cập nhật sản phẩm và giá…
          </p>
        )}
        {productLoadError && (
          <div
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-800"
            role="alert"
          >
            <span>{productLoadError}</span>
            <button
              className="font-semibold underline"
              onClick={() => setRefreshProducts((value) => value + 1)}
              type="button"
            >
              Tải lại
            </button>
          </div>
        )}

        <ul className="divide-y divide-stone-100">
          {items.map((item) => {
            const product = productByKey.get(item.itemKey);
            return (
              <li
                className="flex gap-4 py-5 first:pt-1 last:pb-1"
                key={item.itemKey}
              >
                {product?.image ? (
                  <Image
                    alt={product.imageAlt}
                    className="size-20 shrink-0 rounded-xl bg-stone-100 object-cover sm:size-24"
                    height={96}
                    src={product.image}
                    unoptimized={product.image.startsWith("https://")}
                    width={96}
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="size-20 shrink-0 rounded-xl bg-[#eeeae1] sm:size-24"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link
                        className="font-semibold text-[#29372f] hover:underline"
                        href={`/san-pham/${item.itemKey.split(":")[0]}`}
                      >
                        {product?.name ?? item.itemKey.split(":")[0]}
                      </Link>
                      {product?.label && (
                        <p className="mt-1 text-sm font-medium">
                          {product.label}
                        </p>
                      )}
                      {product &&
                        product.stock !== null &&
                        item.quantity > product.stock && (
                          <p className="text-sm text-red-700">
                            Chỉ còn {product.stock} sản phẩm.
                          </p>
                        )}
                      {product ? (
                        <p className="mt-1 text-sm text-stone-600">
                          {formatPrice(product.price)} / sản phẩm
                        </p>
                      ) : (
                        <p className="mt-1 text-sm text-red-700">
                          Hãy chọn lại phân loại hoặc xóa sản phẩm này.
                        </p>
                      )}
                    </div>
                    <button
                      aria-label={`Xóa ${product?.name ?? "sản phẩm"} khỏi giỏ hàng`}
                      className="shrink-0 text-sm font-medium text-stone-500 underline hover:text-red-700"
                      disabled={isSubmitting}
                      onClick={() => deleteItem(item.itemKey)}
                      type="button"
                    >
                      Xóa
                    </button>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div className="inline-flex items-center rounded-full border border-stone-300">
                      <button
                        aria-label={`Giảm số lượng ${product?.name ?? "sản phẩm"}`}
                        className="size-10 text-lg text-[#29372f] disabled:opacity-40"
                        disabled={isSubmitting || item.quantity <= 1}
                        onClick={() =>
                          changeItemQuantity(item.itemKey, item.quantity - 1)
                        }
                        type="button"
                      >
                        −
                      </button>
                      <span className="w-12 border-x border-stone-200 py-2 text-center text-sm tabular-nums">
                        <span className="sr-only">
                          Số lượng {product?.name ?? "sản phẩm"}:{" "}
                        </span>
                        {item.quantity}
                      </span>
                      <button
                        aria-label={`Tăng số lượng ${product?.name ?? "sản phẩm"}`}
                        className="size-10 text-lg text-[#29372f] disabled:opacity-40"
                        disabled={
                          isSubmitting ||
                          item.quantity >=
                            Math.min(
                              MAX_CART_ITEM_QUANTITY,
                              product?.stock ?? 99,
                            )
                        }
                        onClick={() =>
                          changeItemQuantity(item.itemKey, item.quantity + 1)
                        }
                        type="button"
                      >
                        +
                      </button>
                    </div>
                    <p className="text-right text-sm font-semibold tabular-nums text-[#29372f]">
                      {product
                        ? formatPrice(product.price * item.quantity)
                        : "—"}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {unavailableItems.length > 0 && (
          <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
            Xóa các sản phẩm không còn bán trước khi tiếp tục đặt hàng.
          </p>
        )}
        <Link
          className="inline-flex text-sm font-medium text-[#526b57] hover:underline"
          href="/san-pham"
        >
          ← Tiếp tục xem sản phẩm
        </Link>
      </section>

      <form
        className="space-y-6 rounded-[2rem] border border-stone-200 bg-white p-5 sm:p-7"
        onChange={() => {
          requestId.current = null;
        }}
        onSubmit={submitOrder}
      >
        <header className="space-y-1">
          <h2 className="text-xl font-semibold text-[#29372f]">
            Thông tin đặt hàng
          </h2>
          <p className="text-sm text-stone-600">
            Không cần tạo tài khoản. Cửa hàng sẽ liên hệ để xác nhận đơn.
          </p>
        </header>

        <div className="space-y-4">
          <label className="block text-sm font-medium text-stone-800">
            Họ và tên
            <input
              autoComplete="name"
              className={fieldClassName}
              disabled={isSubmitting}
              name="fullName"
              maxLength={100}
              required
            />
          </label>
          <label className="block text-sm font-medium text-stone-800">
            Số điện thoại
            <input
              autoComplete="tel"
              className={fieldClassName}
              disabled={isSubmitting}
              inputMode="tel"
              name="phone"
              type="tel"
              maxLength={24}
              required
            />
          </label>
          <label className="block text-sm font-medium text-stone-800">
            Địa chỉ giao hàng
            <textarea
              autoComplete="street-address"
              className={fieldClassName}
              disabled={isSubmitting}
              name="address"
              rows={3}
              maxLength={300}
              required
            />
          </label>
          <label className="block text-sm font-medium text-stone-800">
            Ghi chú{" "}
            <span className="font-normal text-stone-500">(không bắt buộc)</span>
            <textarea
              className={fieldClassName}
              disabled={isSubmitting}
              name="note"
              rows={2}
              maxLength={1_000}
              placeholder="Thời gian nhận hàng hoặc lưu ý cho cửa hàng"
            />
          </label>
        </div>

        <div className="space-y-3 border-t border-stone-200 pt-5">
          <div className="flex justify-between gap-4 text-sm text-stone-600">
            <span>Tạm tính</span>
            <span className="font-medium tabular-nums text-stone-900">
              {formatPrice(subtotal)}
            </span>
          </div>
          <div className="flex justify-between gap-4 text-sm text-stone-600">
            <span>Phí giao hàng</span>
            <span className="text-right">Cửa hàng sẽ xác nhận</span>
          </div>
          <div className="flex justify-between gap-4 border-t border-stone-100 pt-3 text-lg font-semibold text-[#29372f]">
            <span>Tổng tiền hàng</span>
            <span className="tabular-nums">{formatPrice(subtotal)}</span>
          </div>
          <p className="text-xs leading-5 text-stone-500">
            Tổng tiền được tính lại từ giá hiện tại trong hệ thống khi bạn đặt
            hàng. Phí giao hàng sẽ được cửa hàng thông báo khi xác nhận.
          </p>
        </div>

        {error && (
          <p
            className="rounded-xl bg-red-50 p-4 text-sm text-red-800"
            role="alert"
          >
            {error}
          </p>
        )}
        <button
          className={buttonClassName}
          disabled={
            isSubmitting ||
            isLoadingProducts ||
            Boolean(productLoadError) ||
            unavailableItems.length > 0 ||
            items.length > MAX_ORDER_ITEM_COUNT ||
            subtotal <= 0
          }
          type="submit"
        >
          {isSubmitting ? "Đang gửi đơn…" : "Đặt hàng"}
        </button>
      </form>
    </div>
  );
}
