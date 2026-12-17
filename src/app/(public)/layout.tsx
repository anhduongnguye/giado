import { type ReactNode, Suspense } from "react";
import { Toaster } from "sonner";
import { CartProvider } from "@/features/cart/cart-provider";
import { SiteFooter } from "@/features/store/components/site-footer";
import { StoreHeader } from "@/features/store/components/store-header";
import { getStoreContacts } from "@/server/store/store.service";

async function ContactHeader() {
  const contacts = await getStoreContacts().catch(() => null);
  return (
    <StoreHeader
      email={contacts?.email}
      phone={contacts?.phone}
      address={contacts?.address}
    />
  );
}

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      <div className="flex min-h-svh flex-col bg-white text-[#28271f] [&>main]:flex-1">
        <Suspense fallback={<StoreHeader />}>
          <ContactHeader />
        </Suspense>
        {children}
        <Suspense fallback={null}>
          <SiteFooter />
        </Suspense>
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
