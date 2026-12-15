"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  FaFacebookF,
  FaLinkedinIn,
  FaTwitter,
  FaYoutube,
} from "react-icons/fa6";
import { HomeLink } from "./storefront-scroll";

const secondaryClass =
  "inline-flex items-center border border-[#b83d08] bg-[#fffbf5] text-[#942a07] hover:bg-[#b83d08] hover:text-white py-4 px-4 min-[380px]:px-8 font-extrabold text-[11px] uppercase tracking-widest transition-all duration-300";

const slides = [
  {
    image: "/images/maki-desk.webp",
    preTitle: "Maki · Giá đỡ điện thoại để bàn",
    title: "Góc làm việc\ngọn gàng\nmỗi ngày",
    description:
      "Điều chỉnh góc nhìn khi học, họp trực tuyến hay xem phim. Giá đỡ nhỏ gọn giúp bạn có thêm chỗ trên bàn.",
    primaryHref: "/san-pham",
    section: "product-categories",
    secondaryLabel: "Danh mục",
  },
  {
    image: "/images/maki-drive.webp",
    preTitle: "Maki · Giá đỡ điện thoại ô tô",
    title: "Bản đồ\nngay trong\ntầm mắt",
    description:
      "Cố định điện thoại trong xe và chỉnh góc màn hình để dễ theo dõi chỉ đường trên từng chuyến đi.",
    primaryHref: "/san-pham",
    section: "tu-van",
    secondaryLabel: "Tư vấn",
  },
  {
    image: "/images/maki-tripod.webp",
    preTitle: "Maki · Gậy chụp ảnh và tripod",
    title: "Cả nhóm\ncùng vào\nkhung hình",
    description:
      "Dựng tripod, chọn góc máy và hẹn giờ để ai cũng có mặt trong bức ảnh kỷ niệm.",
    primaryHref: "/san-pham",
    secondaryHref: "/bai-viet",
    secondaryLabel: "Cẩm nang",
  },
] as const;

type StoreBannerProps = {
  facebook?: string;
  twitter?: string;
  youtube?: string;
  linkedin?: string;
};

export function StoreBanner({
  facebook,
  twitter,
  youtube,
  linkedin,
}: StoreBannerProps) {
  const socials = [
    { label: "Facebook", href: facebook, Icon: FaFacebookF },
    { label: "Twitter", href: twitter, Icon: FaTwitter },
    { label: "YouTube", href: youtube, Icon: FaYoutube },
    { label: "LinkedIn", href: linkedin, Icon: FaLinkedinIn },
  ];
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      setActiveIndex((index) => (index + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative w-full h-[500px] md:h-[700px] lg:h-[800px] overflow-hidden bg-[#fff5e9] font-store">
      <div className="absolute top-0 bottom-0 left-0 z-20 hidden w-[80px] flex-col items-center justify-between border-r border-[#eddfd1] bg-[#fffbf5] py-12 xl:flex">
        <div className="flex flex-col gap-5 text-stone-600">
          {socials.map(({ label, href, Icon }) => (
            <a
              key={label}
              href={href || undefined}
              target={href ? "_blank" : undefined}
              rel="noreferrer"
              aria-label={label}
              aria-disabled={!href}
              className="p-2 transition-colors duration-300 hover:text-[#b83d08]"
            >
              <Icon className="text-sm" />
            </a>
          ))}
        </div>
        <div className="flex flex-col items-center gap-6">
          <div className="h-20 w-px bg-[#e0c8af]" />
          <div className="origin-center rotate-90 whitespace-nowrap py-4 text-[10px] font-extrabold tracking-[0.25em] text-stone-600 uppercase select-none">
            Theo dõi
          </div>
        </div>
      </div>

      <div className="relative h-full w-full">
        {slides.map((slide, idx) => {
          const isActive = idx === activeIndex;

          return (
            <div
              key={slide.image}
              inert={!isActive}
              className={`absolute inset-0 h-full w-full transition-opacity motion-reduce:transition-none ease-in-out ${
                isActive
                  ? "z-10 opacity-100 duration-1000"
                  : "pointer-events-none z-0 opacity-0 delay-1000 duration-0"
              }`}
            >
              <Image
                src={slide.image}
                alt=""
                fill
                preload={idx === 0}
                sizes="100vw"
                className={`object-cover object-[72%_center] md:object-[64%_center] xl:object-center transition-transform motion-reduce:transition-none duration-[10000ms] ease-out ${
                  isActive ? "scale-105" : "scale-100"
                }`}
              />
              <div className="container mx-auto px-6 md:px-12 h-full flex items-center relative z-10 pl-6 xl:pl-36">
                <div className="max-w-[750px]">
                  <span
                    className={`text-[#ffb36b] text-shadow-md text-shadow-black/90 text-[12px] md:text-[14px] font-extrabold uppercase tracking-[0.3em] mb-4 block ${
                      isActive
                        ? "translate-y-0 opacity-100 duration-700 delay-300"
                        : "translate-y-8 opacity-0 duration-300 delay-0"
                    } transition-[opacity,translate] motion-reduce:transition-none`}
                  >
                    {slide.preTitle}
                  </span>
                  <h1
                    className={`text-white text-shadow-md text-shadow-black/70 text-[32px] md:text-[56px] lg:text-[68px] font-extrabold uppercase leading-[1.15] mb-5 tracking-tight whitespace-pre-line ${
                      isActive
                        ? "translate-y-0 opacity-100 duration-700 delay-500"
                        : "translate-y-8 opacity-0 duration-300 delay-0"
                    } transition-[opacity,translate] motion-reduce:transition-none`}
                  >
                    {slide.title}
                  </h1>
                  <p
                    className={`text-white text-shadow-md text-shadow-black text-[14px] md:text-[16px] leading-relaxed mb-8 max-w-[540px] md:w-[48vw] xl:w-[40vw] ${
                      isActive
                        ? "translate-y-0 opacity-100 duration-700 delay-700"
                        : "translate-y-8 opacity-0 duration-300 delay-0"
                    } transition-[opacity,translate] motion-reduce:transition-none`}
                  >
                    {slide.description}
                  </p>
                  <div
                    className={`flex items-center gap-4 ${
                      isActive
                        ? "translate-y-0 opacity-100 duration-700 delay-900"
                        : "translate-y-8 opacity-0 duration-300 delay-0"
                    } transition-[opacity,translate] motion-reduce:transition-none`}
                  >
                    <Link
                      href={slide.primaryHref}
                      className="inline-flex items-center gap-2 bg-[#b83d08] hover:bg-[#942a07] text-white py-4 px-4 min-[380px]:px-8 font-extrabold text-[11px] uppercase tracking-widest transition-colors duration-300"
                    >
                      Xem sản phẩm
                    </Link>
                    {"section" in slide ? (
                      <HomeLink
                        section={slide.section}
                        className={secondaryClass}
                      >
                        {slide.secondaryLabel}
                      </HomeLink>
                    ) : (
                      <Link
                        href={slide.secondaryHref}
                        className={secondaryClass}
                      >
                        {slide.secondaryLabel}
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="absolute bottom-8 right-6 md:right-12 flex items-center gap-3.5 z-25 rounded-full bg-[#fffbf5]/95 px-4 py-3">
        {slides.map((slide, idx) => (
          <button
            key={slide.image}
            type="button"
            aria-pressed={idx === activeIndex}
            onClick={() => setActiveIndex(idx)}
            className={`cursor-pointer rounded-full transition-all duration-300 ${
              idx === activeIndex
                ? "h-2 w-7 bg-[#b83d08]"
                : "h-2.5 w-2.5 bg-stone-400 hover:bg-[#b83d08]"
            }`}
            aria-label={`Chuyển tới slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
