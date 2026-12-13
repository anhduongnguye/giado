"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/features/cart/cart-provider";

const productActionClassName =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-[#29372f] px-5 py-2.5 text-sm font-semibold text-[#29372f] transition hover:bg-[#edf1eb] disabled:cursor-not-allowed disabled:opacity-50";
const buyNowClassName =
  "inline-flex min-h-11 items-center justify-center rounded-full bg-[#29372f] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3c5145] disabled:cursor-not-allowed disabled:opacity-50";

export function AddToCartButton({
  productSlug,
  className = productActionClassName,
}: {
  productSlug: string;
  className?: string;
}) {
  const { addItem, hydrated } = useCart();
  const [message, setMessage] = useState("");

  function handleAdd() {
    setMessage(
      addItem(productSlug)
        ? "Đã thêm vào giỏ hàng."
        : "Giỏ hàng đã đạt giới hạn số lượng.",
    );
  }

  return (
    <div className="space-y-2">
      <button
        className={className}
        disabled={!hydrated}
        onClick={handleAdd}
        type="button"
      >
        Thêm vào giỏ
      </button>
      <p aria-live="polite" className="min-h-5 text-xs text-stone-600">
        {message}
      </p>
    </div>
  );
}

export function ProductPurchaseActions({
  productSlug,
}: {
  productSlug: string;
}) {
  const router = useRouter();
  const { addItem, hydrated } = useCart();
  const [message, setMessage] = useState("");

  function handleAdd() {
    setMessage(
      addItem(productSlug)
        ? "Đã thêm vào giỏ hàng."
        : "Giỏ hàng đã đạt giới hạn số lượng.",
    );
  }

  function handleBuyNow() {
    if (!addItem(productSlug)) {
      setMessage("Giỏ hàng đã đạt giới hạn số lượng.");
      return;
    }
    router.push("/dat-hang");
  }

  return (
    <div className="mt-8 space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          className={productActionClassName}
          disabled={!hydrated}
          onClick={handleAdd}
          type="button"
        >
          Thêm vào giỏ
        </button>
        <button
          className={buyNowClassName}
          disabled={!hydrated}
          onClick={handleBuyNow}
          type="button"
        >
          Mua ngay
        </button>
      </div>
      <p aria-live="polite" className="min-h-5 text-xs text-stone-600">
        {message}
      </p>
    </div>
  );
}
