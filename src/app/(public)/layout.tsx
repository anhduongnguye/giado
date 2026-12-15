import type { ReactNode } from "react";
import { CartProvider } from "@/features/cart/cart-provider";
import { SiteFooter } from "@/features/store/components/site-footer";
import { StoreHeader } from "@/features/store/components/store-header";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      <div className="flex min-h-svh flex-col bg-white text-[#28271f] [&>main]:flex-1">
        <StoreHeader
          email={process.env.MAKI_EMAIL?.trim()}
          phone={process.env.MAKI_PHONE?.trim()}
          address={process.env.MAKI_ADDRESS?.trim()}
        />
        {children}
        <SiteFooter />
      </div>
    </CartProvider>
  );
}
