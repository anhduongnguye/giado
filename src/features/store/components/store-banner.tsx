"use client";

import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/be-vietnam-pro/800.css";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { StoreIcon } from "./store-icon";

const slides = [
  {
    image: "/images/maki-desk.webp",
    preTitle: "Giá đỡ điện thoại Maki — chắc chắn từng góc bàn",
    title: "Góc làm việc\nngăn nắp\nmỗi ngày",
    description:
      "Đặt điện thoại vừa tầm mắt khi học, họp trực tuyến hay xem phim. Bộ sưu tập giá đỡ bàn giúp bạn ngồi thẳng, gọn gàng và thoải mái hơn.",
    primaryHref: "/san-pham",
    secondaryHref: "/#product-categories",
    secondaryLabel: "Danh mục",
  },
  {
    image: "/images/maki-drive.webp",
    preTitle: "Gá điện thoại xe hơi — vững vàng trên mọi cung đường",
    title: "Theo dõi bản đồ\nrõ ràng\nkhông rời tay lái",
    description:
      "Giữ máy cố định khi lái xe, nhìn GPS nhanh và an toàn. Maki thiết kế gá ô tô chắc, dễ lắp, phù hợp hành trình dài.",
    primaryHref: "/san-pham",
    secondaryHref: "/#tu-van",
    secondaryLabel: "Tư vấn",
  },
  {
    image: "/images/maki-tripod.webp",
    preTitle: "Gậy chụp và tripod — ghi trọn khoảnh khắc",
    title: "Chọn góc máy\nhẹn giờ\nvà cùng vào khung hình",
    description:
      "Từ selfie nhóm đến video ngắn, giá đỡ Maki giúp bạn đứng vững, chỉnh góc dễ và lưu lại những chuyến đi đáng nhớ.",
    primaryHref: "/san-pham",
    secondaryHref: "/bai-viet",
    secondaryLabel: "Cẩm nang",
  },
];

type StoreBannerProps = {
  facebook?: string;
};

export function StoreBanner({ facebook }: StoreBannerProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((index) => (index + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative h-[500px] w-full overflow-hidden bg-stone-100 font-['Be_Vietnam_Pro',sans-serif] md:h-[640px] lg:h-[760px]">
      {facebook && (
        <div className="absolute top-0 bottom-0 left-0 z-20 hidden w-[80px] flex-col items-center justify-between border-r border-stone-200 bg-white py-12 xl:flex">
          <a
            href={facebook}
            target="_blank"
            rel="noreferrer"
            className="p-2 text-neutral-400 transition-colors duration-300 hover:text-[#c90003]"
            aria-label="Facebook Maki"
          >
            <StoreIcon name="facebook" size={14} />
          </a>
          <div className="flex flex-col items-center gap-6">
            <div className="h-20 w-px bg-stone-200" />
            <div className="origin-center rotate-90 py-4 text-[10px] font-extrabold tracking-[0.25em] text-neutral-400 uppercase select-none">
              Theo dõi
            </div>
          </div>
        </div>
      )}

      <div className="relative h-full w-full">
        {slides.map((slide, idx) => {
          const isActive = idx === activeIndex;
          const showContent = isActive;

          return (
            <div
              key={slide.image}
              className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ease-in-out ${
                isActive ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
              }`}
            >
              <Image
                src={slide.image}
                alt=""
                fill
                priority={idx === 0}
                sizes="100vw"
                className={`object-cover transition-transform duration-[10000ms] ease-out ${
                  showContent ? "scale-105" : "scale-100"
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-white via-white/55 to-transparent" />
              <div className={`relative z-10 flex h-full items-center px-6 md:px-12 ${facebook ? "xl:pl-36" : ""}`}>
                <div className="max-w-[750px]">
                  <span
                    className={`mb-4 block text-[12px] font-extrabold tracking-[0.3em] text-[#c90003] uppercase md:text-[14px] ${
                      showContent
                        ? "translate-y-0 opacity-100 duration-700 delay-300"
                        : "translate-y-8 opacity-0 duration-300 delay-0"
                    } transform transition-all`}
                  >
                    {slide.preTitle}
                  </span>
                  <h1
                    className={`mb-5 text-[32px] leading-[1.15] font-extrabold tracking-tight text-neutral-900 uppercase whitespace-pre-line md:text-[52px] lg:text-[64px] ${
                      showContent
                        ? "translate-y-0 opacity-100 duration-700 delay-500"
                        : "translate-y-8 opacity-0 duration-300 delay-0"
                    } transform transition-all`}
                  >
                    {slide.title}
                  </h1>
                  <p
                    className={`mb-8 max-w-[600px] text-[14px] leading-relaxed text-neutral-600 md:text-[16px] ${
                      showContent
                        ? "translate-y-0 opacity-100 duration-700 delay-700"
                        : "translate-y-8 opacity-0 duration-300 delay-0"
                    } transform transition-all`}
                  >
                    {slide.description}
                  </p>
                  <div
                    className={`flex flex-wrap items-center gap-4 ${
                      showContent
                        ? "translate-y-0 opacity-100 duration-700 delay-900"
                        : "translate-y-8 opacity-0 duration-300 delay-0"
                    } transform transition-all`}
                  >
                    <Link
                      href={slide.primaryHref}
                      className="inline-flex items-center bg-[#c90003] px-8 py-4 text-[11px] font-extrabold tracking-widest text-white uppercase transition-colors duration-300 hover:bg-[#970000]"
                    >
                      Xem sản phẩm
                    </Link>
                    <Link
                      href={slide.secondaryHref}
                      className="inline-flex items-center border border-stone-300 px-8 py-4 text-[11px] font-extrabold tracking-widest text-neutral-800 uppercase transition-all duration-300 hover:border-[#c90003] hover:bg-[#c90003] hover:text-white"
                    >
                      {slide.secondaryLabel}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="absolute right-6 bottom-8 z-20 flex items-center gap-3.5 md:right-12">
        {slides.map((slide, idx) => (
          <button
            key={slide.image}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className={`cursor-pointer rounded-full transition-all duration-300 ${
              idx === activeIndex
                ? "h-2 w-7 bg-[#c90003]"
                : "h-2.5 w-2.5 bg-stone-400/60 hover:bg-[#c90003]"
            }`}
            aria-label={`Chuyển tới slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
