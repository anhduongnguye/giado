"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/features/cart/cart-provider";

const productActionClassName =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-[#29372f] px-5 py-2.5 text-sm font-semibold text-[#29372f] transition hover:bg-[#edf1eb] disabled:cursor-not-allowed disabled:opacity-50";
const buyNowClassName =
  "inline-flex min-h-11 items-center justify-center rounded-full bg-[#29372f] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3c5145] disabled:cursor-not-allowed disabled:opacity-50";
const compactAddToCartClassName =
  "inline-flex min-h-11 w-full items-center justify-center rounded-sm border border-[#191919] px-2 py-2 text-xs font-semibold text-[#191919] transition hover:bg-[#fff3e9] disabled:cursor-not-allowed disabled:opacity-50 sm:px-3 sm:text-sm";
const compactBuyNowClassName =
  "inline-flex min-h-11 w-full items-center justify-center rounded-sm bg-[#191919] px-2 py-2 text-xs font-semibold text-white transition hover:bg-[#b64200] disabled:cursor-not-allowed disabled:opacity-50 sm:px-3 sm:text-sm";

export function ProductPurchaseActions({
  productSlug,
  compact = false,
}: {
  productSlug: string;
  compact?: boolean;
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
    <div className={compact ? "space-y-1" : "mt-8 space-y-3"}>
      <div
        className={
          compact ? "grid grid-cols-2 gap-2" : "grid gap-3 sm:grid-cols-2"
        }
      >
        <button
          className={
            compact ? compactAddToCartClassName : productActionClassName
          }
          disabled={!hydrated}
          onClick={handleAdd}
          type="button"
        >
          Thêm vào giỏ
        </button>
        <button
          className={compact ? compactBuyNowClassName : buyNowClassName}
          disabled={!hydrated}
          onClick={handleBuyNow}
          type="button"
        >
          Mua ngay
        </button>
      </div>
      <p
        aria-live="polite"
        className={`min-h-5 text-xs text-stone-600 ${compact ? "text-center" : ""}`}
      >
        {message}
      </p>
    </div>
  );
}
