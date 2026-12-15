"use client";

import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/be-vietnam-pro/800.css";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { CartLink } from "@/features/cart/components/cart-link";
import { MakiLogo } from "./maki-logo";
import { StoreIcon } from "./store-icon";

type StoreHeaderProps = {
  phone?: string;
  email?: string;
  address?: string;
};

const navItems = [
  { label: "Trang chủ", href: "/" },
  { label: "Sản phẩm", href: "/san-pham" },
  { label: "Danh mục", href: "/#product-categories" },
  { label: "Cẩm nang", href: "/bai-viet" },
  { label: "Liên hệ", href: "/#tu-van" },
];

const navLinkClass =
  "text-[12px] font-extrabold uppercase tracking-widest text-neutral-800 transition-colors hover:text-[#c90003]";

export function StoreHeader({ phone, email, address }: StoreHeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuId = useId();

  const closeMenu = () => setIsMenuOpen(false);

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  return (
    <>
      <header className="sticky top-0 z-50 hidden h-[120px] w-full border-t-2 border-t-[#c90003] border-b border-stone-200 bg-white font-['Be_Vietnam_Pro',sans-serif] lg:flex">
        <div className="flex h-full w-[280px] shrink-0 items-center justify-center border-r border-stone-200 bg-[#fff8f6] px-6">
          <Link
            href="/"
            aria-label="Maki – Trang chủ"
            className="inline-flex items-center gap-2.5"
          >
            <MakiLogo
              drum="/images/maki-drum.svg"
              flag="/images/maki-flag.svg"
              className="size-12"
            />
            <span className="text-[28px] leading-none font-extrabold tracking-[0.06em] text-[#c90003]">
              MAKI
            </span>
          </Link>
        </div>
        <div className="flex h-full min-w-0 flex-1 flex-col">
          <div className="flex h-[45px] items-center border-b border-stone-200 bg-[#faf7f6] px-8 text-[12px] font-semibold tracking-wide text-neutral-500">
            {email ? (
              <div className="flex h-full items-center gap-2 border-r border-stone-200 px-6">
                <StoreIcon name="mail" size={14} className="text-[#c90003]" />
                <a
                  href={`mailto:${email}`}
                  className="transition-colors hover:text-[#c90003]"
                >
                  {email}
                </a>
              </div>
            ) : null}
            {phone ? (
              <div className="flex h-full items-center gap-2 border-r border-stone-200 px-6">
                <span className="animate-pulse text-[#c90003]">
                  <StoreIcon name="phone" size={14} />
                </span>
                <a
                  href={`tel:${phone.replace(/\s/g, "")}`}
                  className="transition-colors hover:text-[#c90003]"
                >
                  {phone}
                </a>
              </div>
            ) : null}
            {address ? (
              <div className="flex h-full min-w-0 items-center gap-2 px-6">
                <StoreIcon name="pin" size={14} className="shrink-0 text-[#c90003]" />
                <span className="truncate">{address}</span>
              </div>
            ) : null}
            {!email && !phone && !address ? (
              <p className="px-6">
                Giá đỡ điện thoại cho bàn làm việc, xe máy và ô tô
              </p>
            ) : null}
          </div>
          <div className="flex h-[75px] items-center justify-between bg-white pl-8 pr-0">
            <nav className="h-full" aria-label="Điều hướng chính">
              <ul className="flex h-full items-center gap-7">
                {navItems.map((item) => (
                  <li key={item.href} className="flex h-full items-center">
                    <Link href={item.href} className={navLinkClass}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mr-8 flex h-full items-center gap-6">
              <div className="h-8 w-px bg-stone-200" />
              <Link
                href="/#tu-van"
                className="flex items-center gap-1.5 text-[12px] font-extrabold uppercase tracking-widest text-[#c90003] transition-colors duration-300 hover:text-[#970000]"
              >
                Tư vấn miễn phí
              </Link>
              <CartLink />
            </div>
          </div>
        </div>
      </header>

      <header className="sticky top-0 z-50 flex h-[70px] w-full items-center justify-between border-t-2 border-t-[#c90003] border-b border-stone-200 bg-white px-5 font-['Be_Vietnam_Pro',sans-serif] lg:hidden">
        <Link
          href="/"
          aria-label="Maki – Trang chủ"
          className="inline-flex items-center gap-2"
        >
          <MakiLogo
            drum="/images/maki-drum.svg"
            flag="/images/maki-flag.svg"
            className="size-10"
          />
          <span className="text-[22px] leading-none font-extrabold tracking-[0.06em] text-[#c90003]">
            MAKI
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setIsMenuOpen((open) => !open)}
          className="p-1 text-neutral-800 transition-colors hover:text-[#c90003]"
          aria-label={isMenuOpen ? "Đóng menu" : "Mở menu"}
          aria-expanded={isMenuOpen}
          aria-controls={menuId}
        >
          <StoreIcon name={isMenuOpen ? "close" : "menu"} size={22} />
        </button>
      </header>

      <div
        className={`fixed inset-0 top-[70px] z-30 bg-black/40 transition-opacity duration-300 lg:hidden ${
          isMenuOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        onClick={closeMenu}
        aria-hidden="true"
      />

      <div
        id={menuId}
        role="dialog"
        aria-modal={isMenuOpen}
        aria-hidden={!isMenuOpen}
        aria-label="Menu điều hướng"
        className={`fixed inset-x-0 top-[70px] z-40 flex flex-col gap-6 border-t border-stone-200 bg-white px-8 py-6 shadow-2xl transition-all duration-300 ease-out lg:hidden ${
          isMenuOpen
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-2 opacity-0"
        }`}
      >
        <nav className="flex flex-col gap-1" aria-label="Điều hướng di động">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeMenu}
              className="border-b border-stone-100 py-2 text-[13px] font-extrabold uppercase tracking-wider text-neutral-800 transition-colors hover:text-[#c90003]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex flex-col gap-3">
          <Link
            href="/san-pham"
            onClick={closeMenu}
            className="w-full bg-[#c90003] py-3 text-center text-[12px] font-extrabold uppercase tracking-widest text-white transition-colors duration-300 hover:bg-[#970000]"
          >
            Xem sản phẩm
          </Link>
          <Link
            href="/dat-hang"
            onClick={closeMenu}
            className="w-full border border-stone-300 py-3 text-center text-[12px] font-extrabold uppercase tracking-widest text-neutral-800 transition-colors hover:border-[#c90003] hover:text-[#c90003]"
          >
            Giỏ hàng
          </Link>
        </div>
      </div>
    </>
  );
}
