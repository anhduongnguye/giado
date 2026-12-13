"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useRef, useState } from "react";
import {
  MAX_ORDER_QUANTITY,
  type OrderConfirmation,
  type OrderResponse,
} from "@/features/checkout/order.types";
import { formatPrice } from "@/features/products/format-price";
import type { Product } from "@/features/products/product.types";

const fieldClassName =
  "mt-2 block w-full rounded-lg border border-neutral-300 px-3 py-2.5 font-normal focus:border-blue-700 focus:outline-2 focus:outline-blue-700";

export function CheckoutForm({
  product,
}: {
  product: Pick<Product, "slug" | "name" | "price">;
}) {
  const [quantity, setQuantity] = useState("1");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<OrderConfirmation | null>(null);
  const confirmationHeading = useRef<HTMLHeadingElement>(null);
  const requestId = useRef<string | null>(null);
  const total = product.price * Number(quantity);

  useEffect(() => {
    if (order) confirmationHeading.current?.focus();
  }, [order]);

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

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
          productSlug: product.slug,
          quantity: Number(fields.get("quantity")),
          fullName: fields.get("fullName"),
          phone: fields.get("phone"),
          address: fields.get("address"),
        }),
      });
      const result: OrderResponse = await response.json();

      if (response.ok && "data" in result) {
        setOrder(result.data);
        return;
      }

      setError(
        "message" in result
          ? result.message
          : "Chưa thể đặt hàng. Vui lòng thử lại.",
      );
    } catch {
      setError("Chưa thể kết nối để đặt hàng. Vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (order) {
    return (
      <section
        className="max-w-lg space-y-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-6"
        role="status"
      >
        <div className="space-y-1">
          <h2
            ref={confirmationHeading}
            tabIndex={-1}
            className="text-2xl font-semibold text-emerald-950"
          >
            Đặt hàng thành công
          </h2>
          <p className="text-sm text-emerald-900">
            Cửa hàng đã nhận được đơn của bạn.
          </p>
        </div>
        <dl className="space-y-3 text-sm">
          <div>
            <dt className="text-neutral-600">Mã đơn</dt>
            <dd className="font-semibold">{order.code}</dd>
          </div>
          <div>
            <dt className="text-neutral-600">Sản phẩm</dt>
            <dd>
              {order.productName} × {order.quantity}
            </dd>
          </div>
          <div>
            <dt className="text-neutral-600">Tổng tiền</dt>
            <dd className="font-semibold">{formatPrice(order.total)}</dd>
          </div>
        </dl>
        <Link
          className="inline-flex text-sm font-medium text-blue-700 hover:underline"
          href="/san-pham"
        >
          Xem sản phẩm khác
        </Link>
      </section>
    );
  }

  return (
    <form
      method="post"
      onSubmit={submitOrder}
      className="grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_18rem]"
    >
      <fieldset disabled={isSubmitting} className="space-y-5">
        <legend className="mb-4 text-lg font-semibold">
          Thông tin nhận hàng
        </legend>
        <label className="block text-sm font-medium">
          Họ và tên
          <input
            className={fieldClassName}
            name="fullName"
            autoComplete="name"
            maxLength={100}
            required
          />
        </label>
        <label className="block text-sm font-medium">
          Số điện thoại
          <input
            className={fieldClassName}
            type="tel"
            name="phone"
            autoComplete="tel"
            maxLength={24}
            required
          />
        </label>
        <label className="block text-sm font-medium">
          Địa chỉ giao hàng
          <textarea
            className={fieldClassName}
            name="address"
            autoComplete="street-address"
            rows={3}
            maxLength={300}
            required
          />
        </label>
        <label className="block max-w-28 text-sm font-medium">
          Số lượng
          <input
            className={fieldClassName}
            type="number"
            name="quantity"
            min={1}
            max={Math.min(
              MAX_ORDER_QUANTITY,
              Math.floor(Number.MAX_SAFE_INTEGER / product.price),
            )}
            step={1}
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            required
          />
        </label>
        {error && (
          <p className="text-sm text-red-700" role="alert">
            {error}
          </p>
        )}
        <button
          className="rounded-lg bg-blue-700 px-5 py-3 font-medium text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 disabled:opacity-60"
          type="submit"
        >
          {isSubmitting ? "Đang đặt hàng…" : "Đặt hàng"}
        </button>
      </fieldset>

      <aside className="space-y-3 rounded-2xl border border-neutral-200 bg-neutral-50 p-5">
        <h2 className="font-semibold">Đơn hàng</h2>
        <p className="text-sm text-neutral-700">{product.name}</p>
        <dl className="space-y-2 border-t border-neutral-200 pt-3 text-sm">
          <div className="flex justify-between gap-2">
            <dt className="text-neutral-600">Đơn giá</dt>
            <dd>{formatPrice(product.price)}</dd>
          </div>
          <div className="flex justify-between gap-2 font-semibold">
            <dt>Tổng tiền</dt>
            <dd>
              {total > 0 && Number.isSafeInteger(total)
                ? formatPrice(total)
                : "—"}
            </dd>
          </div>
        </dl>
      </aside>
    </form>
  );
}
