"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type {
  AccountPasswordFormState,
  AccountProfileFormState,
  AdminAccountProfile,
} from "@/features/admin-account/account.types";
import { changeAccountPasswordAction } from "@/features/admin-account/account-password.action";
import { updateAccountProfileAction } from "@/features/admin-account/account-profile.action";

const profileInitialState: AccountProfileFormState = {};
const passwordInitialState: AccountPasswordFormState = {};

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
        <Button
          aria-controls="account-profile-form"
          aria-expanded={activePanel === "profile"}
          className="min-w-0"
          onClick={() =>
            setActivePanel(activePanel === "profile" ? null : "profile")
          }
          size="lg"
          type="button"
          variant={activePanel === "profile" ? "outline" : "default"}
        >
          {activePanel === "profile" ? "Đóng chỉnh sửa" : "Chỉnh sửa thông tin"}
        </Button>
        <Button
          aria-controls="account-password-form"
          aria-expanded={activePanel === "password"}
          className="min-w-0"
          onClick={() =>
            setActivePanel(activePanel === "password" ? null : "password")
          }
          size="lg"
          type="button"
          variant={activePanel === "password" ? "outline" : "default"}
        >
          {activePanel === "password" ? "Đóng đổi mật khẩu" : "Đổi mật khẩu"}
        </Button>
      </div>

      {activePanel === "profile" && (
        <Card
          aria-labelledby="profile-form-title"
          className="gap-5 p-6"
          id="account-profile-form"
        >
          <header className="mb-5 space-y-1">
            <h2 className="text-lg font-semibold" id="profile-form-title">
              Chỉnh sửa thông tin tài khoản
            </h2>
            <p className="text-sm text-muted-foreground">
              Tên tài khoản đăng nhập không thể thay đổi tại đây.
            </p>
          </header>
          <form action={profileAction} className="space-y-5" noValidate>
            {profileState.message && (
              <p
                className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                role="alert"
              >
                {profileState.message}
              </p>
            )}
            {profileState.success && (
              <p
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
                role="status"
              >
                {profileState.success}
              </p>
            )}

            <div className="space-y-2">
              <Label htmlFor="name">Họ và tên</Label>
              <Input
                autoComplete="name"
                id="name"
                name="name"
                type="text"
                maxLength={100}
                defaultValue={profileState.values?.name ?? account.name}
                aria-invalid={profileState.fieldErrors?.name ? true : undefined}
                aria-describedby={
                  profileState.fieldErrors?.name ? "name-error" : undefined
                }
                required
              />
              {profileState.fieldErrors?.name && (
                <p className="text-sm text-destructive" id="name-error">
                  {profileState.fieldErrors.name}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Số điện thoại</Label>
              <Input
                autoComplete="tel"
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
                <p className="text-sm text-destructive" id="phone-error">
                  {profileState.fieldErrors.phone}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                autoComplete="email"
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
                <p className="text-sm text-destructive" id="email-error">
                  {profileState.fieldErrors.email}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Địa chỉ</Label>
              <Textarea
                autoComplete="street-address"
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
                <p className="text-sm text-destructive" id="address-error">
                  {profileState.fieldErrors.address}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <Button disabled={profilePending} size="lg" type="submit">
                {profilePending ? "Đang lưu…" : "Lưu thay đổi"}
              </Button>
              <Button
                onClick={() => setActivePanel(null)}
                size="lg"
                type="button"
                variant="outline"
              >
                Hủy
              </Button>
            </div>
          </form>
        </Card>
      )}

      {activePanel === "password" && (
        <Card
          aria-labelledby="password-form-title"
          className="gap-5 p-6"
          id="account-password-form"
        >
          <header className="mb-5 space-y-1">
            <h2 className="text-lg font-semibold" id="password-form-title">
              Đổi mật khẩu
            </h2>
            <p className="text-sm text-muted-foreground">
              Sau khi đổi, bạn sẽ đăng xuất và cần đăng nhập lại bằng mật khẩu
              mới.
            </p>
          </header>
          <form action={passwordAction} className="space-y-5" noValidate>
            {passwordState.message && (
              <p
                className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                role="alert"
              >
                {passwordState.message}
              </p>
            )}

            <div className="space-y-2">
              <Label htmlFor="currentPassword">Mật khẩu cũ</Label>
              <Input
                autoComplete="current-password"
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
                <p
                  className="text-sm text-destructive"
                  id="current-password-error"
                >
                  {passwordState.fieldErrors.currentPassword}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="newPassword">Mật khẩu mới</Label>
              <Input
                autoComplete="new-password"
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
                <p className="text-sm text-destructive" id="new-password-error">
                  {passwordState.fieldErrors.newPassword}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Dùng ít nhất 12 ký tự.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Xác nhận mật khẩu mới</Label>
              <Input
                autoComplete="new-password"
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
                <p
                  className="text-sm text-destructive"
                  id="confirm-password-error"
                >
                  {passwordState.fieldErrors.confirmPassword}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <Button disabled={passwordPending} size="lg" type="submit">
                {passwordPending ? "Đang đổi…" : "Đổi mật khẩu"}
              </Button>
              <Button
                onClick={() => setActivePanel(null)}
                size="lg"
                type="button"
                variant="outline"
              >
                Hủy
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
