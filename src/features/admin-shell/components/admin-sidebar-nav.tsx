"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/admin", label: "Tổng quan" },
  { href: "/admin/tai-khoan", label: "Tài khoản" },
  { href: "/admin/danh-muc", label: "Danh mục" },
  { href: "/admin/san-pham", label: "Sản phẩm" },
  { href: "/admin/don-hang", label: "Đơn hàng" },
];

export function AdminSidebarNav() {
  const pathname = usePathname();

  return (
    <ul className="space-y-1">
      {navItems.map((item) => {
        const isActive =
          pathname === item.href ||
          (item.href !== "/admin" && pathname.startsWith(`${item.href}/`));

        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={
                isActive
                  ? "block rounded-lg bg-neutral-800 px-3 py-2 text-sm font-semibold text-white"
                  : "block rounded-lg px-3 py-2 text-sm font-medium text-neutral-300 hover:bg-neutral-800 hover:text-white"
              }
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
