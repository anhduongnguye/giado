"use client";

import {
  ChartNoAxesColumnIncreasingIcon,
  PackageIcon,
  ShoppingBagIcon,
  TagsIcon,
  UserRoundIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const navItems = [
  {
    href: "/admin",
    label: "Tổng quan",
    icon: ChartNoAxesColumnIncreasingIcon,
  },
  { href: "/admin/don-hang", label: "Đơn hàng", icon: ShoppingBagIcon },
  { href: "/admin/san-pham", label: "Sản phẩm", icon: PackageIcon },
  { href: "/admin/danh-muc", label: "Danh mục", icon: TagsIcon },
  { href: "/admin/tai-khoan", label: "Tài khoản", icon: UserRoundIcon },
];

export function AdminSidebarNav() {
  const pathname = usePathname();

  return (
    <SidebarMenu>
      {navItems.map(({ href, label, icon: Icon }) => {
        const isActive =
          pathname === href ||
          (href !== "/admin" && pathname.startsWith(`${href}/`));

        return (
          <SidebarMenuItem key={href}>
            <SidebarMenuButton
              isActive={isActive}
              render={
                <Link
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                />
              }
              tooltip={label}
            >
              <Icon />
              <span>{label}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}
