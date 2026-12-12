import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { hasDemoAdminSession } from "@/server/admin/demo-admin.auth";

async function AdminAccountLinks() {
  if (!(await hasDemoAdminSession())) return null;

  return (
    <>
      <Link
        className="text-sm font-medium hover:underline"
        href="/admin/san-pham"
      >
        Sản phẩm
      </Link>
      <form method="post" action="/api/v1/admin/auth/logout">
        <button className="text-sm font-medium hover:underline" type="submit">
          Đăng xuất
        </button>
      </form>
    </>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="bg-neutral-900 text-white">
        <nav
          aria-label="Quản trị"
          className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4"
        >
          <Link className="font-semibold" href="/admin">
            Quản trị
          </Link>
          <div className="flex flex-wrap items-center gap-4">
            <Link className="text-sm font-medium hover:underline" href="/">
              Xem cửa hàng
            </Link>
            <Suspense fallback={null}>
              <AdminAccountLinks />
            </Suspense>
          </div>
        </nav>
      </header>
      {children}
    </>
  );
}
