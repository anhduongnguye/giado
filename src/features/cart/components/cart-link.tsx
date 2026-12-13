"use client";

import Link from "next/link";
import { useCart } from "@/features/cart/cart-provider";

export function CartLink() {
  const { cartCount, hydrated } = useCart();

  return (
    <Link
      aria-label={hydrated ? `Giỏ hàng, ${cartCount} sản phẩm` : "Giỏ hàng"}
      className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#29372f] transition hover:border-[#29372f]"
      href="/dat-hang"
    >
      <span aria-hidden="true">🛒</span>
      <span>Giỏ hàng</span>
      <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-[#edf1eb] px-1.5 py-0.5 text-xs">
        {hydrated ? cartCount : "…"}
      </span>
    </Link>
  );
}
