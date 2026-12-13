import type { Metadata } from "next";
import { Suspense } from "react";
import { CartCheckout } from "@/features/checkout/components/cart-checkout";

export const metadata: Metadata = {
  title: "Giỏ hàng và đặt hàng | Giá đỡ điện thoại",
};

export default function CheckoutPage() {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-7 px-5 py-9 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#738171]">
          Giỏ hàng của bạn
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-[#29372f] sm:text-4xl">
          Kiểm tra và đặt hàng
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-stone-600">
          Chỉnh số lượng sản phẩm, nhập thông tin nhận hàng và gửi đơn cho cửa
          hàng.
        </p>
      </header>
      <Suspense
        fallback={
          <p
            className="rounded-2xl bg-white p-6 text-sm text-stone-600"
            role="status"
          >
            Đang tải giỏ hàng…
          </p>
        }
      >
        <CartCheckout />
      </Suspense>
    </main>
  );
}
