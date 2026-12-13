import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getRememberedAdminLogin } from "@/server/admin/admin.auth";
import { getAdminProducts } from "@/server/admin/admin-products.service";

export const metadata: Metadata = { title: "Tài khoản | Quản trị" };

async function AccountDetails() {
  const products = await getAdminProducts();
  if (!products) redirect("/admin/dang-nhap");
  const username = await getRememberedAdminLogin();

  return (
    <div className="space-y-6">
      <dl className="grid max-w-md gap-4 rounded-xl border border-neutral-200 bg-white p-6">
        <div className="space-y-1">
          <dt className="text-sm text-neutral-500">Tên đăng nhập</dt>
          <dd className="font-medium">
            {username || "Chưa ghi nhớ tên đăng nhập"}
          </dd>
        </div>
        <div className="space-y-1">
          <dt className="text-sm text-neutral-500">Mật khẩu</dt>
          <dd className="text-neutral-600">
            Quản lý trong Supabase, bảng accounts. Đổi mật khẩu sẽ thu hồi các
            phiên đăng nhập cũ.
          </dd>
        </div>
      </dl>
    </div>
  );
}

export default function AdminAccountPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">Tài khoản</h1>
        <p className="text-sm text-neutral-600">
          Thông tin tài khoản quản trị đang đăng nhập.
        </p>
      </header>
      <Suspense fallback={<p role="status">Đang tải tài khoản…</p>}>
        <AccountDetails />
      </Suspense>
      <Link
        className="inline-block text-sm font-medium text-blue-700 hover:underline"
        href="/admin/san-pham"
      >
        Quản lý sản phẩm
      </Link>
    </div>
  );
}
