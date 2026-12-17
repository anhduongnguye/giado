"use client";

import {
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
  IconMenu2,
  IconX,
} from "@tabler/icons-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { AdminSidebarNav } from "./admin-sidebar-nav";
import "./admin-sidebar.scss";

export function AdminSidebar() {
  const [open, setOpen] = useState(false);
  const [folded, setFolded] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const FoldIcon = folded
    ? IconLayoutSidebarLeftExpand
    : IconLayoutSidebarLeftCollapse;
  const MenuIcon = open ? IconX : IconMenu2;
  return (
    <div className="admin-sidebar" data-folded={folded}>
      <aside
        className={`navbar navbar-vertical navbar-expand-lg${folded ? " navbar-folded" : ""}`}
        onKeyDown={(event) => {
          if (event.key === "Escape" && open) {
            setOpen(false);
            toggle.current?.focus();
          }
        }}
      >
        <div className="container-fluid">
          <div className="navbar-brand">
            <Link href="/admin" onClick={() => setOpen(false)}>
              <span>Quản trị</span>
            </Link>
            <button
              ref={toggle}
              type="button"
              className="navbar-toggler"
              aria-label={open ? "Đóng menu" : "Mở menu"}
              aria-controls="sidebar-menu"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              <MenuIcon className="icon" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="desktop-toggle"
              aria-label={folded ? "Mở rộng thanh bên" : "Thu gọn thanh bên"}
              aria-controls="sidebar-menu"
              aria-expanded={!folded}
              onClick={() => setFolded(!folded)}
            >
              <FoldIcon className="icon" aria-hidden="true" />
            </button>
          </div>
          <nav
            id="sidebar-menu"
            className={`collapse navbar-collapse${open ? " show" : ""}`}
            aria-label="Quản trị"
          >
            <AdminSidebarNav onNavigate={() => setOpen(false)} />
          </nav>
        </div>
      </aside>
    </div>
  );
}
