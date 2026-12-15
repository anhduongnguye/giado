import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { CartProvider } from "@/features/cart/cart-provider";
import { SiteFooter } from "@/features/store/components/site-footer";
import { StoreHeader } from "@/features/store/components/store-header";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      <div className="flex min-h-svh flex-col bg-white text-[#28271f] [&>main]:flex-1">
        <StoreHeader
          email={process.env.MAKI_EMAIL?.trim() || "lienhe@giado.vn"}
          phone={process.env.MAKI_PHONE?.trim() || "0981237417"}
          address={
            process.env.MAKI_ADDRESS?.trim() ||
            "TDP Phe Tu, Phong Thai, Thanh Pho Hue"
          }
        />
        {children}
        <SiteFooter />
        <Toaster
          position="top-center"
          richColors
          closeButton
          containerAriaLabel="Thông báo"
          toastOptions={{ closeButtonAriaLabel: "Đóng thông báo" }}
        />
      </div>
    </CartProvider>
  );
}
