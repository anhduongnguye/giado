"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useCart } from "@/features/cart/cart-provider";
import { cartKey } from "@/features/products/catalog";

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
  variantId,
  quantity = 1,
  stock,
  disabled = false,
}: {
  productSlug: string;
  compact?: boolean;
  variantId: string;
  quantity?: number;
  stock: number | null;
  disabled?: boolean;
}) {
  const router = useRouter();
  const { addItem, hydrated, items } = useCart();

  function handleAdd(buyNow = false) {
    const id = "product-cart";
    const key = cartKey(productSlug, variantId);
    if (
      stock !== null &&
      (items.find((i) => i.itemKey === key)?.quantity ?? 0) + quantity > stock
    ) {
      toast.error("Số lượng trong giỏ vượt quá tồn kho.", { id });
      return;
    }
    if (!addItem(key, quantity)) {
      toast.error("Giỏ hàng đã đạt giới hạn số lượng.", {
        id,
      });
      return;
    }
    if (buyNow) {
      toast.dismiss(id);
      router.push("/dat-hang");
      return;
    }
    toast.success("Đã thêm vào giỏ hàng.", {
      id,
    });
  }

  return (
    <div
      className={
        compact ? "grid grid-cols-2 gap-2" : "mt-8 grid gap-3 sm:grid-cols-2"
      }
    >
      <button
        className={compact ? compactAddToCartClassName : productActionClassName}
        disabled={!hydrated || disabled || stock === 0}
        onClick={() => handleAdd()}
        type="button"
      >
        Thêm vào giỏ
      </button>
      <button
        className={compact ? compactBuyNowClassName : buyNowClassName}
        disabled={!hydrated || disabled || stock === 0}
        onClick={() => handleAdd(true)}
        type="button"
      >
        Mua ngay
      </button>
    </div>
  );
}
