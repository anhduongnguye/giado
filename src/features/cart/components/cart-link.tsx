"use client";

import Link from "next/link";
import { FaCartShopping } from "react-icons/fa6";
import { useCart } from "@/features/cart/cart-provider";

export function CartLink({ onClick }: { onClick?: () => void }) {
  const { cartCount, hydrated } = useCart();

  return (
    <Link
      aria-label={hydrated ? `Giỏ hàng, ${cartCount} sản phẩm` : "Giỏ hàng"}
      className="relative inline-flex size-11 items-center justify-center text-stone-600 transition-colors hover:text-neutral-700"
      href="/dat-hang"
      onClick={onClick}
      title="Giỏ hàng"
    >
      <FaCartShopping size={23} aria-hidden="true" />
      {hydrated && cartCount > 0 && (
        <span
          aria-hidden="true"
          className="absolute -top-0.5 -right-1 min-w-5 rounded-full bg-[#970000] px-1 text-center text-[11px] leading-5 font-bold text-white ring-2 ring-white"
        >
          {cartCount > 99 ? "99+" : cartCount}
        </span>
      )}
    </Link>
  );
}
