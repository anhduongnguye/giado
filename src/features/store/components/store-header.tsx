"use client";

import { useEffect, useId, useState } from "react";
import {
  FaBars,
  FaEnvelope,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaTimes,
} from "react-icons/fa";
import { CartLink } from "@/features/cart/components/cart-link";
import { phoneHref } from "@/features/store/contact-profile";
import { MakiLogo } from "./maki-logo";
import { HomeLink } from "./storefront-scroll";

type StoreHeaderProps = {
  phone?: string | null;
  email?: string | null;
  address?: string | null;
};

const navItems = [
  { label: "Trang chủ", section: undefined },
  { label: "Danh mục", section: "product-categories" },
  { label: "Sản phẩm", section: "featured-products" },
  { label: "Liên hệ", section: "tu-van" },
] as const;

const navLinkClass =
  "text-[12px] font-extrabold uppercase tracking-widest text-stone-600 transition-colors hover:text-[#cf1717]";

export function StoreHeader({ phone, email, address }: StoreHeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuId = useId();

  const closeMenu = () => setIsMenuOpen(false);

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 64rem)");
    const onResize = () => setIsMenuOpen(false);
    desktop.addEventListener("change", onResize);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      desktop.removeEventListener("change", onResize);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  return (
    <>
      <header className="hidden lg:flex w-full h-[120px] bg-white sticky top-0 z-50 border-b border-[#9700001a] font-store text-[#970000]">
        <div className="w-[280px] h-full bg-white flex items-center justify-center px-6 border-r border-[#9700001a] shrink-0">
          <a
            href="/"
            aria-label="Maki – Trang chủ"
            className="flex w-[220px] max-w-full h-[72px] items-center justify-center"
          >
            <MakiLogo />
          </a>
        </div>
        <div className="min-w-0 flex-grow flex flex-col justify-center h-full">
          {(email || phone || address) && (
            <div className="flex h-[45px] items-center gap-6 border-b border-[#9700001a] bg-white px-8 text-xs font-semibold tracking-wide">
              {email && (
                <a
                  href={`mailto:${email}`}
                  className="flex min-w-0 items-center gap-2 hover:text-[#cf1717]"
                >
                  <FaEnvelope className="text-[15.5px] shrink-0" />
                  <span className="truncate text-stone-600">{email}</span>
                </a>
              )}
              {phone && (
                <a
                  href={phoneHref(phone)}
                  className="flex shrink-0 items-center gap-2 hover:text-[#cf1717]"
                >
                  <FaPhoneAlt className="text-[15.5px] shrink-0 motion-safe:animate-pulse" />
                  <span className="text-stone-600">{phone}</span>
                </a>
              )}
              {address && (
                <div className="flex min-w-0 items-center gap-2">
                  <FaMapMarkerAlt className="text-[15.5px] shrink-0" />
                  <span className="truncate text-stone-600" title={address}>
                    {address}
                  </span>
                </div>
              )}
            </div>
          )}
          <div className="flex h-[75px] items-center justify-between bg-white pl-8 pr-0">
            <nav className="h-full" aria-label="Điều hướng chính">
              <ul className="flex h-full items-center gap-7">
                {navItems.map((item) => (
                  <li key={item.label} className="flex h-full items-center">
                    <HomeLink section={item.section} className={navLinkClass}>
                      {item.label}
                    </HomeLink>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mr-20 flex h-full items-center gap-6">
              <div className="h-8 w-px bg-[#9700001a]" />
              <CartLink />
            </div>
          </div>
        </div>
      </header>

      <header className="font-store text-[#970000] lg:hidden w-full h-[70px] bg-white sticky top-0 z-50 flex items-center justify-between px-6 border-b border-[#9700001a]">
        <a
          href="/"
          aria-label="Maki – Trang chủ"
          onClick={closeMenu}
          className="flex w-[160px] max-w-[55vw] h-[52px] items-center justify-center"
        >
          <MakiLogo />
        </a>
        <div className="flex items-center gap-3">
          <CartLink onClick={closeMenu} />
          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            className="p-1 transition-colors hover:text-[#cf1717]"
            aria-label={isMenuOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={isMenuOpen}
            aria-controls={menuId}
          >
            {isMenuOpen ? <FaTimes size={22} /> : <FaBars size={22} />}
          </button>
        </div>
      </header>

      <div
        className={`fixed inset-0 top-[70px] z-30 bg-stone-900/35 transition-opacity duration-300 lg:hidden ${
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
        inert={!isMenuOpen}
        aria-label="Menu điều hướng"
        className={`font-store text-stone-600 fixed inset-x-0 top-[70px] z-40 flex flex-col gap-6 border-t border-[#9700001a] max-h-[calc(100dvh-70px)] overflow-y-auto bg-white px-8 py-6 shadow-2xl transition-all duration-300 ease-out lg:hidden ${
          isMenuOpen
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-2 opacity-0"
        }`}
      >
        <nav className="flex flex-col gap-4" aria-label="Điều hướng di động">
          {navItems.map((item) => (
            <HomeLink
              key={item.label}
              section={item.section}
              onClick={closeMenu}
              className="border-b border-[#9700001a] py-2 text-[13px] font-extrabold uppercase tracking-wider transition-colors hover:text-[#cf1717]"
            >
              {item.label}
            </HomeLink>
          ))}
        </nav>
      </div>
    </>
  );
}
