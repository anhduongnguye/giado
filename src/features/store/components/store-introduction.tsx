import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/features/products/format-price";

type StoreIntroductionProps = {
  name: string;
  description: string;
  heroProduct?: {
    name: string;
    price: number;
    image: string | null;
    imageAlt: string;
  };
};

export function StoreIntroduction({
  name,
  description,
  heroProduct,
}: StoreIntroductionProps) {
  return (
    <section
      aria-labelledby="store-title"
      className="grid gap-8 overflow-hidden rounded-[2rem] bg-[#ece8df] p-5 sm:p-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:p-10"
    >
      <div className="flex flex-col justify-center py-4 sm:py-7 lg:py-10">
        <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#637265]">
          Gọn gàng cho góc của bạn
        </p>
        <h1
          id="store-title"
          className="max-w-2xl text-4xl font-semibold leading-[1.08] tracking-[-0.04em] text-[#29372f] sm:text-5xl lg:text-6xl"
        >
          {name}
        </h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-stone-600 sm:text-lg sm:leading-8">
          {description ||
            "Khám phá những mẫu giá đỡ điện thoại phù hợp cho bàn làm việc, học tập và giải trí."}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Link
            className="inline-flex items-center gap-3 rounded-full bg-[#29372f] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#3c5145] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#29372f]"
            href="/san-pham"
          >
            Xem sản phẩm <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
      <div className="relative min-h-[280px] overflow-hidden rounded-[1.5rem] bg-[#d9d1c2] sm:min-h-[370px]">
        {heroProduct?.image ? (
          <Image
            src={heroProduct.image}
            alt={heroProduct.imageAlt}
            fill
            priority
            sizes="(min-width: 1024px) 44vw, 90vw"
            className="object-cover"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_45%_35%,#f6f1e8_0%,#d9d1c2_68%)]"
          >
            <div className="absolute left-1/2 top-1/2 h-40 w-28 -translate-x-1/2 -translate-y-1/2 rotate-6 rounded-[2rem] border-[10px] border-[#29372f] bg-[#e9e5da] shadow-2xl" />
            <div className="absolute bottom-10 left-1/2 h-5 w-52 -translate-x-1/2 rounded-full bg-[#29372f] shadow-xl" />
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent p-5 pt-20 sm:p-7 sm:pt-24">
          <div className="flex items-end justify-between gap-4 text-white">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-white/75">
                Ảnh minh họa
              </p>
              <p className="mt-1 text-lg font-semibold sm:text-xl">
                {heroProduct?.name ?? "Giá đỡ điện thoại"}
              </p>
            </div>
            {heroProduct && (
              <p className="shrink-0 rounded-full bg-white/15 px-3.5 py-2 text-sm font-semibold backdrop-blur-md">
                {formatPrice(heroProduct.price)}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
