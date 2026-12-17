"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Slide } from "@/features/store/banner";
import type { Contacts } from "@/features/store/contact-profile";
import { storeSocialLinks } from "./social-links";
import { HomeLink } from "./storefront-scroll";

const secondaryClass =
  "inline-flex items-center border border-[#b83d08] bg-[#fffbf5] text-[#942a07] hover:bg-[#b83d08] hover:text-white py-4 px-4 min-[380px]:px-8 font-extrabold text-[11px] uppercase tracking-widest transition-all duration-300";

export function StoreBanner({
  contacts,
  slides,
}: {
  slides: Slide[];
  contacts?: Partial<Contacts> | null;
}) {
  const socials = storeSocialLinks(contacts);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (
      slides.length < 2 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const timer = setInterval(() => {
      setActiveIndex((index) => (index + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);
  if (!slides.length) return null;

  return (
    <div className="relative grid w-full min-h-[500px] md:min-h-[700px] lg:min-h-[800px] overflow-hidden bg-[#fff5e9] font-store">
      {socials.length > 0 && (
        <div className="absolute top-0 bottom-0 left-0 z-20 hidden w-[80px] flex-col items-center justify-between border-r border-[#eddfd1] bg-[#fffbf5] py-12 xl:flex">
          <div className="flex flex-col gap-5 text-stone-600">
            {socials.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="p-2 transition-colors duration-300 hover:text-[#b83d08] focus-visible:outline-2 focus-visible:outline-[#b83d08]"
              >
                <Icon className="text-[15.5px]" aria-hidden="true" />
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
      )}

      <div className="relative grid min-w-0 w-full">
        {slides.map((slide, idx) => {
          const isActive = idx === activeIndex % slides.length;

          return (
            <div
              key={slide.position}
              inert={!isActive}
              className={`relative col-start-1 row-start-1 w-full min-w-0 overflow-hidden transition-opacity motion-reduce:transition-none ease-in-out ${
                isActive
                  ? "z-10 opacity-100 duration-1000"
                  : "pointer-events-none z-0 opacity-0 delay-1000 duration-0"
              }`}
            >
              <Image
                src={slide.image}
                unoptimized={slide.image.startsWith("https://")}
                alt=""
                fill
                preload={idx === 0}
                sizes="100vw"
                className={`object-cover object-[60%_35%] transition-transform motion-reduce:transition-none duration-[10000ms] ease-out ${
                  isActive ? "scale-105" : "scale-100"
                }`}
              />
              <div className="absolute inset-0 bg-linear-to-r from-black/70 to-black/25 md:to-transparent" />
              <div className="container mx-auto px-5 md:px-12 py-20 h-full flex items-center relative z-10 xl:pl-36">
                <div className="min-w-0 max-w-[750px] [overflow-wrap:anywhere]">
                  {slide.pre_title && (
                    <span
                      className={`text-[#ffb36b] text-[12px] md:text-[14px] font-extrabold uppercase tracking-[0.3em] mb-4 block ${
                        isActive
                          ? "translate-y-0 opacity-100 duration-700 delay-300"
                          : "translate-y-8 opacity-0 duration-300 delay-0"
                      } transition-[opacity,translate] motion-reduce:transition-none`}
                    >
                      {slide.pre_title}
                    </span>
                  )}
                  <h1
                    className={`text-white text-[32px] md:text-[56px] lg:text-[68px] font-extrabold uppercase leading-[1.15] mb-5 tracking-tight whitespace-pre-line ${
                      isActive
                        ? "translate-y-0 opacity-100 duration-700 delay-500"
                        : "translate-y-8 opacity-0 duration-300 delay-0"
                    } transition-[opacity,translate] motion-reduce:transition-none`}
                  >
                    {slide.title}
                  </h1>
                  {slide.description && (
                    <p
                      className={`text-white text-[14px] md:text-[16px] leading-relaxed mb-8 max-w-[540px] md:w-[48vw] xl:w-[40vw] ${
                        isActive
                          ? "translate-y-0 opacity-100 duration-700 delay-700"
                          : "translate-y-8 opacity-0 duration-300 delay-0"
                      } transition-[opacity,translate] motion-reduce:transition-none`}
                    >
                      {slide.description}
                    </p>
                  )}
                  <div
                    className={`flex flex-wrap items-center gap-4 ${
                      isActive
                        ? "translate-y-0 opacity-100 duration-700 delay-900"
                        : "translate-y-8 opacity-0 duration-300 delay-0"
                    } transition-[opacity,translate] motion-reduce:transition-none`}
                  >
                    <Link
                      href="/san-pham"
                      className="inline-flex items-center gap-2 bg-[#b83d08] hover:bg-[#942a07] text-white py-4 px-4 min-[380px]:px-8 font-extrabold text-[11px] uppercase tracking-widest transition-colors duration-300"
                    >
                      Xem sản phẩm
                    </Link>
                    {slide.position !== 3 ? (
                      <HomeLink
                        section={
                          slide.position === 1 ? "product-categories" : "tu-van"
                        }
                        className={secondaryClass}
                      >
                        {slide.position === 1 ? "Danh mục" : "Tư vấn"}
                      </HomeLink>
                    ) : (
                      <Link href="/bai-viet" className={secondaryClass}>
                        Cẩm nang
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {slides.length > 1 && (
        <div className="absolute bottom-8 right-6 md:right-12 flex items-center gap-3.5 z-25 rounded-full bg-[#fffbf5]/95 px-4 py-3">
          {slides.map((slide, idx) => (
            <button
              key={slide.position}
              type="button"
              aria-pressed={idx === activeIndex % slides.length}
              onClick={() => setActiveIndex(idx)}
              className={`cursor-pointer rounded-full transition-all duration-300 ${
                idx === activeIndex % slides.length
                  ? "h-2 w-7 bg-[#b83d08]"
                  : "h-2.5 w-2.5 bg-stone-400 hover:bg-[#b83d08]"
              }`}
              aria-label={`Chuyển tới slide ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
