"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { AccountPasswordFormState } from "@/features/admin-account/account.types";
import { clearAdminSession, hasAdminSession } from "@/server/admin/admin.auth";
import { changeAdminAccountPassword } from "@/server/admin/admin-account.service";

function readText(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value : "";
}

export async function changeAccountPasswordAction(
  _previousState: AccountPasswordFormState,
  formData: FormData,
): Promise<AccountPasswordFormState> {
  if (!(await hasAdminSession())) redirect("/admin/dang-nhap");

  const currentPassword = readText(formData.get("currentPassword"));
  const newPassword = readText(formData.get("newPassword"));
  const confirmPassword = readText(formData.get("confirmPassword"));
  const fieldErrors: NonNullable<AccountPasswordFormState["fieldErrors"]> = {};

  if (!currentPassword || currentPassword.length > 128) {
    fieldErrors.currentPassword = "Nhập mật khẩu hiện tại.";
  }
  if (newPassword.length < 12 || newPassword.length > 128) {
    fieldErrors.newPassword = "Mật khẩu mới cần từ 12 đến 128 ký tự.";
  }
  if (confirmPassword !== newPassword) {
    fieldErrors.confirmPassword = "Hai mật khẩu mới chưa khớp.";
  }
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  let result: Awaited<ReturnType<typeof changeAdminAccountPassword>>;
  try {
    result = await changeAdminAccountPassword({
      currentPassword,
      newPassword,
    });
  } catch (error) {
    console.error("Admin password update failed", error);
    return {
      message: "Chưa thể đổi mật khẩu. Vui lòng thử lại.",
    };
  }

  if (result === undefined) redirect("/admin/dang-nhap");
  if (!result.ok) {
    if (result.reason === "invalid-current-password") {
      return {
        fieldErrors: { currentPassword: "Mật khẩu hiện tại chưa đúng." },
      };
    }
    if (result.reason === "same-password") {
      return {
        fieldErrors: {
          newPassword: "Mật khẩu mới cần khác mật khẩu hiện tại.",
        },
      };
    }
    return { message: "Không tìm thấy tài khoản quản trị." };
  }

  revalidatePath("/admin/tai-khoan");
  await clearAdminSession();
  redirect("/admin/dang-nhap?thong-bao=mat-khau-da-doi");
}
