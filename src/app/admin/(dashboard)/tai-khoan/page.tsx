import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AccountManagementForms } from "@/features/admin-account/components/account-management-forms";
import { AdminPageHeader } from "@/features/admin-shell/components/admin-page-header";
import { hasAdminSession } from "@/server/admin/admin.auth";
import { getAdminAccountProfile } from "@/server/admin/admin-account.service";

export const metadata: Metadata = { title: "Tài khoản quản lý | Quản trị" };

async function AccountDetails() {
  if (!(await hasAdminSession())) redirect("/admin/dang-nhap");

  const account = await getAdminAccountProfile();
  if (!account) {
    return (
      <p
        className="rounded-lg border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950"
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
      <Card>
        <CardContent className="grid gap-5 pt-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1">
            <dt className="text-sm text-muted-foreground">Họ và tên</dt>
            <dd className="font-medium">{account.name}</dd>
          </div>
          <div className="space-y-1">
            <dt className="text-sm text-muted-foreground">Tên tài khoản</dt>
            <dd className="font-medium">{account.username}</dd>
          </div>
          <div className="space-y-1">
            <dt className="text-sm text-muted-foreground">Số điện thoại</dt>
            <dd className="break-words font-medium">
              {account.phone || "Chưa cập nhật"}
            </dd>
          </div>
          <div className="space-y-1">
            <dt className="text-sm text-muted-foreground">Email</dt>
            <dd className="break-words font-medium">
              {account.email || "Chưa cập nhật"}
            </dd>
          </div>
          <div className="space-y-1 sm:col-span-2 lg:col-span-3">
            <dt className="text-sm text-muted-foreground">Địa chỉ</dt>
            <dd className="break-words font-medium">
              {account.address || "Chưa cập nhật"}
            </dd>
          </div>
          <div className="space-y-1">
            <dt className="text-sm text-muted-foreground">
              Ngày tạo tài khoản
            </dt>
            <dd className="font-medium">
              {new Date(account.createdAt).toLocaleDateString("vi-VN", {
                timeZone: "Asia/Ho_Chi_Minh",
              })}
            </dd>
          </div>
        </CardContent>
      </Card>
      <AccountManagementForms account={account} />
    </div>
  );
}

export default function AdminAccountPage() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <AdminPageHeader
        title="Tài khoản quản lý"
        description="Quản lý hồ sơ và mật khẩu của tài khoản đang đăng nhập."
      />
      <Suspense fallback={<p role="status">Đang tải thông tin tài khoản…</p>}>
        <AccountDetails />
      </Suspense>
      <Link
        className={buttonVariants({ variant: "link", size: "sm" })}
        href="/admin/san-pham"
      >
        Quản lý sản phẩm
      </Link>
    </div>
  );
}
