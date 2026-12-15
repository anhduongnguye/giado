import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AccountManagementForms } from "@/features/admin-account/components/account-management-forms";
import { hasAdminSession } from "@/server/admin/admin.auth";
import { getAdminAccountProfile } from "@/server/admin/admin-account.service";

export const metadata: Metadata = { title: "Tài khoản quản lý | Quản trị" };

async function AccountDetails() {
  if (!(await hasAdminSession())) redirect("/admin/dang-nhap");

  const account = await getAdminAccountProfile();
  if (!account) {
    return (
      <p
        className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950"
        role="alert"
      >
        Đã đăng nhập nhưng chưa tải được hồ sơ quản trị. Hãy áp dụng các
        migration{" "}
        <code className="font-semibold">
          20261213160000_add_admin_account_profile.sql
        </code>{" "}
        và{" "}
        <code className="font-semibold">
          20261213170000_add_admin_account_address.sql
        </code>{" "}
        và{" "}
        <code className="font-semibold">
          20261213190000_rename_admin_account_display_name_to_name.sql
        </code>{" "}
        trong Supabase, sau đó tải lại trang.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <dl className="grid gap-5 rounded-xl border border-neutral-200 bg-white p-6 sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-1">
          <dt className="text-sm text-neutral-500">Họ và tên</dt>
          <dd className="font-medium">{account.name}</dd>
        </div>
        <div className="space-y-1">
          <dt className="text-sm text-neutral-500">Tên tài khoản</dt>
          <dd className="font-medium">{account.username}</dd>
        </div>
        <div className="space-y-1">
          <dt className="text-sm text-neutral-500">Số điện thoại</dt>
          <dd className="break-words font-medium">
            {account.phone || "Chưa cập nhật"}
          </dd>
        </div>
        <div className="space-y-1">
          <dt className="text-sm text-neutral-500">Email</dt>
          <dd className="break-words font-medium">
            {account.email || "Chưa cập nhật"}
          </dd>
        </div>
        <div className="space-y-1 sm:col-span-2 lg:col-span-3">
          <dt className="text-sm text-neutral-500">Địa chỉ</dt>
          <dd className="break-words font-medium">
            {account.address || "Chưa cập nhật"}
          </dd>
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
