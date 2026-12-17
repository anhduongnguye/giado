"use client";

import {
  IconArticle,
  IconBuildingStore,
  IconCategory,
  IconLayoutDashboard,
  IconLogout,
  IconPackage,
  IconSettings,
  IconShoppingCart,
  IconUser,
} from "@tabler/icons-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";

const navItems = [
  { href: "/admin", label: "Tổng quan", icon: IconLayoutDashboard },
  {
    href: "/admin/don-hang",
    label: "Đơn hàng",
    icon: IconShoppingCart,
    group: "Bán hàng",
  },
  { href: "/admin/san-pham", label: "Sản phẩm", icon: IconPackage },
  { href: "/admin/danh-muc", label: "Danh mục", icon: IconCategory },
  {
    href: "/admin/bai-viet",
    label: "Bài viết",
    icon: IconArticle,
    group: "Cửa hàng",
  },
  {
    href: "/admin/thong-tin-cua-hang",
    label: "Thông tin cửa hàng",
    icon: IconSettings,
  },
  { href: "/admin/tai-khoan", label: "Tài khoản", icon: IconUser },
];

export function AdminSidebarNav({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  return (
    <>
      <ul className="navbar-nav">
        {navItems.map(({ href, label, icon: Icon, group }) => {
          const active =
            pathname === href ||
            (href !== "/admin" && pathname.startsWith(`${href}/`));
          return (
            <Fragment key={href}>
              {group && <li className="nav-section-title">{group}</li>}
              <li className={active ? "nav-item active" : "nav-item"}>
                <Link
                  className="nav-link"
                  href={href}
                  title={label}
                  aria-label={label}
                  aria-current={active ? "page" : undefined}
                  onClick={onNavigate}
                >
                  <span className="nav-link-icon">
                    <Icon className="icon" aria-hidden="true" />
                  </span>
                  <span className="nav-link-title">{label}</span>
                </Link>
              </li>
            </Fragment>
          );
        })}
      </ul>
      <div className="navbar-side">
        <ul className="navbar-nav">
          <li className="nav-item">
            <Link
              className="nav-link"
              href="/"
              title="Xem cửa hàng"
              aria-label="Xem cửa hàng"
              onClick={onNavigate}
            >
              <span className="nav-link-icon">
                <IconBuildingStore className="icon" aria-hidden="true" />
              </span>
              <span className="nav-link-title">Xem cửa hàng</span>
            </Link>
          </li>
          <li className="nav-item">
            <form method="post" action="/api/v1/admin/auth/logout">
              <button
                className="nav-link"
                type="submit"
                title="Đăng xuất"
                aria-label="Đăng xuất"
              >
                <span className="nav-link-icon">
                  <IconLogout className="icon" aria-hidden="true" />
                </span>
                <span className="nav-link-title">Đăng xuất</span>
              </button>
            </form>
          </li>
        </ul>
      </div>
    </>
  );
}
