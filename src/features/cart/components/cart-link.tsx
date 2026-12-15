"use client";

import Link from "next/link";
import { useCart } from "@/features/cart/cart-provider";

export function CartLink() {
  const { cartCount, hydrated } = useCart();

  return (
    <Link
      aria-label={hydrated ? `Giỏ hàng, ${cartCount} sản phẩm` : "Giỏ hàng"}
      className="inline-flex items-center gap-2 bg-[#c90003] px-5 py-3 text-[11px] font-extrabold tracking-widest text-white uppercase transition-colors duration-300 hover:bg-[#970000]"
      href="/dat-hang"
    >
      <span>Giỏ hàng</span>
      <span className="inline-flex min-w-5 items-center justify-center bg-white px-1.5 py-0.5 text-[10px] text-[#c90003]">
        {hydrated ? cartCount : "…"}
      </span>
    </Link>
  );
}
