"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { AccountProfileFormState } from "@/features/admin-account/account.types";
import { hasAdminSession } from "@/server/admin/admin.auth";
import { updateAdminAccountProfile } from "@/server/admin/admin-account.service";

const phonePattern = /^\+?[0-9]{8,15}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readText(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value : "";
}

export async function updateAccountProfileAction(
  _previousState: AccountProfileFormState,
  formData: FormData,
): Promise<AccountProfileFormState> {
  if (!(await hasAdminSession())) redirect("/admin/dang-nhap");

  const values = {
    displayName: readText(formData.get("displayName")),
    phone: readText(formData.get("phone")).trim(),
    email: readText(formData.get("email")).trim().toLowerCase(),
    address: readText(formData.get("address")).trim(),
  };
  const fieldErrors: NonNullable<AccountProfileFormState["fieldErrors"]> = {};

  if (!values.displayName.trim()) {
    fieldErrors.displayName = "Vui lòng nhập tên hiển thị.";
  } else if (values.displayName.trim().length > 100) {
    fieldErrors.displayName = "Tên hiển thị tối đa 100 ký tự.";
  }
  if (values.phone && !phonePattern.test(values.phone)) {
    fieldErrors.phone =
      "Nhập số điện thoại gồm 8–15 chữ số, có thể bắt đầu bằng +.";
  }
  if (
    values.email &&
    (values.email.length > 254 || !emailPattern.test(values.email))
  ) {
    fieldErrors.email = "Địa chỉ email chưa hợp lệ.";
  }
  if (values.address.length > 300) {
    fieldErrors.address = "Địa chỉ tối đa 300 ký tự.";
  }
  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors, values };
  }

  let updated: Awaited<ReturnType<typeof updateAdminAccountProfile>>;
  try {
    updated = await updateAdminAccountProfile({
      displayName: values.displayName.trim(),
      phone: values.phone,
      email: values.email,
      address: values.address,
    });
  } catch (error) {
    console.error("Admin account profile update failed", error);
    return {
      message: "Chưa thể lưu thông tin tài khoản. Vui lòng thử lại.",
      values,
    };
  }
  if (updated === undefined) redirect("/admin/dang-nhap");
  if (!updated)
    return { message: "Không tìm thấy tài khoản quản trị.", values };

  revalidatePath("/admin/tai-khoan");
  return { success: "Đã cập nhật thông tin tài khoản.", values };
}
