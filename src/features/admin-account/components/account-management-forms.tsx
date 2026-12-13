"use client";

import { useActionState, useState } from "react";
import type {
  AccountPasswordFormState,
  AccountProfileFormState,
  AdminAccountProfile,
} from "@/features/admin-account/account.types";
import { changeAccountPasswordAction } from "@/features/admin-account/account-password.action";
import { updateAccountProfileAction } from "@/features/admin-account/account-profile.action";

const profileInitialState: AccountProfileFormState = {};
const passwordInitialState: AccountPasswordFormState = {};
const fieldClassName =
  "block w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm focus:border-neutral-900 focus:outline-2 focus:outline-neutral-900";
const primaryButtonClassName =
  "rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 disabled:opacity-60";
const secondaryButtonClassName =
  "rounded-lg border border-neutral-300 bg-white px-5 py-2.5 text-sm font-semibold text-neutral-800 hover:bg-neutral-50 disabled:opacity-60";

type ActivePanel = "profile" | "password" | null;

export function AccountManagementForms({
  account,
}: {
  account: AdminAccountProfile;
}) {
  const [activePanel, setActivePanel] = useState<ActivePanel>(null);
  const [profileState, profileAction, profilePending] = useActionState(
    updateAccountProfileAction,
    profileInitialState,
  );
  const [passwordState, passwordAction, passwordPending] = useActionState(
    changeAccountPasswordAction,
    passwordInitialState,
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-3">
        <button
          aria-controls="account-profile-form"
          aria-expanded={activePanel === "profile"}
          className={
            activePanel === "profile"
              ? secondaryButtonClassName
              : primaryButtonClassName
          }
          onClick={() =>
            setActivePanel(activePanel === "profile" ? null : "profile")
          }
          type="button"
        >
          {activePanel === "profile" ? "Đóng chỉnh sửa" : "Chỉnh sửa thông tin"}
        </button>
        <button
          aria-controls="account-password-form"
          aria-expanded={activePanel === "password"}
          className={
            activePanel === "password"
              ? secondaryButtonClassName
              : primaryButtonClassName
          }
          onClick={() =>
            setActivePanel(activePanel === "password" ? null : "password")
          }
          type="button"
        >
          {activePanel === "password" ? "Đóng đổi mật khẩu" : "Đổi mật khẩu"}
        </button>
      </div>

      {activePanel === "profile" && (
        <section
          aria-labelledby="profile-form-title"
          className="rounded-xl border border-neutral-200 bg-white p-6"
          id="account-profile-form"
        >
          <header className="mb-5 space-y-1">
            <h2 className="text-lg font-semibold" id="profile-form-title">
              Chỉnh sửa thông tin tài khoản
            </h2>
            <p className="text-sm text-neutral-600">
              Tên tài khoản đăng nhập không thể thay đổi tại đây.
            </p>
          </header>
          <form action={profileAction} className="space-y-5" noValidate>
            {profileState.message && (
              <p
                className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800"
                role="alert"
              >
                {profileState.message}
              </p>
            )}
            {profileState.success && (
              <p
                className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800"
                role="status"
              >
                {profileState.success}
              </p>
            )}

            <div className="space-y-2">
              <label
                className="block text-sm font-medium"
                htmlFor="displayName"
              >
                Họ và tên
              </label>
              <input
                autoComplete="name"
                className={fieldClassName}
                id="displayName"
                name="displayName"
                type="text"
                maxLength={100}
                defaultValue={
                  profileState.values?.displayName ?? account.displayName
                }
                aria-invalid={
                  profileState.fieldErrors?.displayName ? true : undefined
                }
                aria-describedby={
                  profileState.fieldErrors?.displayName
                    ? "display-name-error"
                    : undefined
                }
                required
              />
              {profileState.fieldErrors?.displayName && (
                <p className="text-sm text-red-700" id="display-name-error">
                  {profileState.fieldErrors.displayName}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium" htmlFor="phone">
                Số điện thoại
              </label>
              <input
                autoComplete="tel"
                className={fieldClassName}
                id="phone"
                name="phone"
                type="tel"
                inputMode="tel"
                maxLength={16}
                placeholder="0901234567"
                defaultValue={profileState.values?.phone ?? account.phone ?? ""}
                aria-invalid={
                  profileState.fieldErrors?.phone ? true : undefined
                }
                aria-describedby={
                  profileState.fieldErrors?.phone ? "phone-error" : undefined
                }
              />
              {profileState.fieldErrors?.phone && (
                <p className="text-sm text-red-700" id="phone-error">
                  {profileState.fieldErrors.phone}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium" htmlFor="email">
                Email
              </label>
              <input
                autoComplete="email"
                className={fieldClassName}
                id="email"
                name="email"
                type="email"
                maxLength={254}
                placeholder="ten@congty.vn"
                defaultValue={profileState.values?.email ?? account.email ?? ""}
                aria-invalid={
                  profileState.fieldErrors?.email ? true : undefined
                }
                aria-describedby={
                  profileState.fieldErrors?.email ? "email-error" : undefined
                }
              />
              {profileState.fieldErrors?.email && (
                <p className="text-sm text-red-700" id="email-error">
                  {profileState.fieldErrors.email}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium" htmlFor="address">
                Địa chỉ
              </label>
              <textarea
                autoComplete="street-address"
                className={fieldClassName}
                id="address"
                name="address"
                rows={3}
                maxLength={300}
                placeholder="Số nhà, đường, phường/xã, tỉnh/thành phố"
                defaultValue={profileState.values?.address ?? account.address}
                aria-invalid={
                  profileState.fieldErrors?.address ? true : undefined
                }
                aria-describedby={
                  profileState.fieldErrors?.address
                    ? "address-error"
                    : undefined
                }
              />
              {profileState.fieldErrors?.address && (
                <p className="text-sm text-red-700" id="address-error">
                  {profileState.fieldErrors.address}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                className={primaryButtonClassName}
                disabled={profilePending}
                type="submit"
              >
                {profilePending ? "Đang lưu…" : "Lưu thay đổi"}
              </button>
              <button
                className={secondaryButtonClassName}
                onClick={() => setActivePanel(null)}
                type="button"
              >
                Hủy
              </button>
            </div>
          </form>
        </section>
      )}

      {activePanel === "password" && (
        <section
          aria-labelledby="password-form-title"
          className="rounded-xl border border-neutral-200 bg-white p-6"
          id="account-password-form"
        >
          <header className="mb-5 space-y-1">
            <h2 className="text-lg font-semibold" id="password-form-title">
              Đổi mật khẩu
            </h2>
            <p className="text-sm text-neutral-600">
              Sau khi đổi, bạn sẽ đăng xuất và cần đăng nhập lại bằng mật khẩu
              mới.
            </p>
          </header>
          <form action={passwordAction} className="space-y-5" noValidate>
            {passwordState.message && (
              <p
                className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800"
                role="alert"
              >
                {passwordState.message}
              </p>
            )}

            <div className="space-y-2">
              <label
                className="block text-sm font-medium"
                htmlFor="currentPassword"
              >
                Mật khẩu cũ
              </label>
              <input
                autoComplete="current-password"
                className={fieldClassName}
                id="currentPassword"
                name="currentPassword"
                type="password"
                maxLength={128}
                aria-invalid={
                  passwordState.fieldErrors?.currentPassword ? true : undefined
                }
                aria-describedby={
                  passwordState.fieldErrors?.currentPassword
                    ? "current-password-error"
                    : undefined
                }
                required
              />
              {passwordState.fieldErrors?.currentPassword && (
                <p className="text-sm text-red-700" id="current-password-error">
                  {passwordState.fieldErrors.currentPassword}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label
                className="block text-sm font-medium"
                htmlFor="newPassword"
              >
                Mật khẩu mới
              </label>
              <input
                autoComplete="new-password"
                className={fieldClassName}
                id="newPassword"
                name="newPassword"
                type="password"
                minLength={12}
                maxLength={128}
                aria-invalid={
                  passwordState.fieldErrors?.newPassword ? true : undefined
                }
                aria-describedby={
                  passwordState.fieldErrors?.newPassword
                    ? "new-password-error"
                    : undefined
                }
                required
              />
              {passwordState.fieldErrors?.newPassword ? (
                <p className="text-sm text-red-700" id="new-password-error">
                  {passwordState.fieldErrors.newPassword}
                </p>
              ) : (
                <p className="text-xs text-neutral-500">
                  Dùng ít nhất 12 ký tự.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label
                className="block text-sm font-medium"
                htmlFor="confirmPassword"
              >
                Xác nhận mật khẩu mới
              </label>
              <input
                autoComplete="new-password"
                className={fieldClassName}
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                minLength={12}
                maxLength={128}
                aria-invalid={
                  passwordState.fieldErrors?.confirmPassword ? true : undefined
                }
                aria-describedby={
                  passwordState.fieldErrors?.confirmPassword
                    ? "confirm-password-error"
                    : undefined
                }
                required
              />
              {passwordState.fieldErrors?.confirmPassword && (
                <p className="text-sm text-red-700" id="confirm-password-error">
                  {passwordState.fieldErrors.confirmPassword}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                className={primaryButtonClassName}
                disabled={passwordPending}
                type="submit"
              >
                {passwordPending ? "Đang đổi…" : "Đổi mật khẩu"}
              </button>
              <button
                className={secondaryButtonClassName}
                onClick={() => setActivePanel(null)}
                type="button"
              >
                Hủy
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
