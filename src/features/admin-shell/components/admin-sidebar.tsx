import Link from "next/link";
import { AdminSidebarNav } from "@/features/admin-shell/components/admin-sidebar-nav";

export function AdminSidebar() {
  return (
    <aside className="flex w-full flex-col gap-6 bg-neutral-900 px-4 py-6 text-white md:min-h-screen md:w-60 md:shrink-0">
      <Link className="px-3 font-semibold text-lg" href="/admin">
        Quản trị
      </Link>
      <nav aria-label="Quản trị">
        <AdminSidebarNav />
      </nav>
      <div className="mt-auto space-y-2 border-t border-neutral-800 pt-4">
        <Link
          className="block rounded-lg px-3 py-2 text-sm font-medium text-neutral-300 hover:bg-neutral-800 hover:text-white"
          href="/"
        >
          Xem cửa hàng
        </Link>
        <form method="post" action="/api/v1/admin/auth/logout">
          <button
            className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-neutral-300 hover:bg-neutral-800 hover:text-white"
            type="submit"
          >
            Đăng xuất
          </button>
        </form>
      </div>
    </aside>
  );
}
