import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ProductGrid } from "@/features/products/components/product-grid";
import { StoreIntroduction } from "@/features/store/components/store-introduction";
import { demoProducts } from "@/server/products/demo-products";
import { getStoreProfile } from "@/server/store/store.service";

async function StoreIntroductionContent() {
  await connection();
  const store = await getStoreProfile();

  if (!store) {
    return <p>Thông tin cửa hàng đang được cập nhật.</p>;
  }

  return <StoreIntroduction {...store} />;
}

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl space-y-10 px-6 py-12 sm:py-16">
      <Suspense fallback={<p role="status">Đang tải thông tin cửa hàng…</p>}>
        <StoreIntroductionContent />
      </Suspense>
      <section aria-labelledby="featured-products" className="space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="featured-products" className="text-2xl font-semibold">
            Sản phẩm nổi bật
          </h2>
          <Link
            className="text-sm font-medium text-blue-700 hover:underline"
            href="/san-pham"
          >
            Xem tất cả sản phẩm
          </Link>
        </div>
        <ProductGrid products={demoProducts} />
      </section>
    </main>
  );
}
