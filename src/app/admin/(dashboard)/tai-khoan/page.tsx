import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AccountManagementForms } from "@/features/admin-account/components/account-management-forms";
import { getAdminAccountProfile } from "@/server/admin/admin-account.service";

export const metadata: Metadata = { title: "Tài khoản quản lý | Quản trị" };

async function AccountDetails() {
  const account = await getAdminAccountProfile();
  if (!account) redirect("/admin/dang-nhap");

  return (
    <div className="space-y-6">
      <dl className="grid gap-4 rounded-xl border border-neutral-200 bg-white p-6 sm:grid-cols-2">
        <div className="space-y-1">
          <dt className="text-sm text-neutral-500">Tên đăng nhập</dt>
          <dd className="font-medium">{account.username}</dd>
        </div>
        <div className="space-y-1">
          <dt className="text-sm text-neutral-500">Ngày tạo tài khoản</dt>
          <dd className="font-medium">
            {new Date(account.createdAt).toLocaleDateString("vi-VN", {
              timeZone: "Asia/Ho_Chi_Minh",
            })}
          </dd>
        </div>
      </dl>
      <AccountManagementForms account={account} />
    </div>
  );
}

export default function AdminAccountPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">Tài khoản quản lý</h1>
        <p className="text-sm text-neutral-600">
          Quản lý hồ sơ và mật khẩu của tài khoản đang đăng nhập.
        </p>
      </header>
      <Suspense fallback={<p role="status">Đang tải thông tin tài khoản…</p>}>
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
