import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Notice, Workspace } from "@/components/admin/workspace";
import { AccountManagementForms } from "@/features/admin-account/components/account-management-forms";
import { hasAdminSession } from "@/server/admin/admin.auth";
import { getAdminAccountProfile } from "@/server/admin/admin-account.service";

export const metadata: Metadata = { title: "Tài khoản quản lý | Quản trị" };

async function AccountDetails() {
  if (!(await hasAdminSession())) redirect("/admin/dang-nhap");

  const account = await getAdminAccountProfile();
  if (!account)
    return (
      <Notice error="Không tải được hồ sơ quản trị. Hãy tải lại trang hoặc kiểm tra cấu hình tài khoản." />
    );
  return <AccountManagementForms account={account} />;
}

export default function AdminAccountPage() {
  return (
    <Workspace title="Tài khoản quản lý">
      <Suspense fallback={<p role="status">Đang tải thông tin tài khoản…</p>}>
        <AccountDetails />
      </Suspense>
    </Workspace>
  );
}
