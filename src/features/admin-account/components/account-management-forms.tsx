"use client";

import {
  IconCalendar,
  IconDeviceFloppy,
  IconEye,
  IconEyeOff,
  IconLock,
  IconUser,
} from "@tabler/icons-react";
import { useActionState, useState } from "react";
import { adminDate, FieldError, Notice } from "@/components/admin/workspace";
import type { AdminAccountProfile } from "@/features/admin-account/account.types";
import { changeAccountPasswordAction } from "@/features/admin-account/account-password.action";
import { updateAccountProfileAction } from "@/features/admin-account/account-profile.action";

const fields = [
  {
    key: "name",
    label: "Họ và tên",
    type: "text",
    auto: "name",
    limit: 100,
    placeholder: "Họ và tên của bạn",
  },
  {
    key: "email",
    label: "Email",
    type: "email",
    auto: "email",
    limit: 254,
    placeholder: "ten@congty.vn",
  },
  {
    key: "phone",
    label: "Số điện thoại",
    type: "tel",
    auto: "tel",
    limit: 16,
    placeholder: "0901234567",
  },
  {
    key: "address",
    label: "Địa chỉ",
    type: "text",
    auto: "street-address",
    limit: 300,
    placeholder: "Số nhà, đường, phường/xã, tỉnh/thành phố",
  },
] as const;

function PasswordField({
  name,
  label,
  error,
}: {
  name: string;
  label: string;
  error?: string;
}) {
  const [reveal, setReveal] = useState(false);
  const current = name === "currentPassword";
  const Eye = reveal ? IconEyeOff : IconEye;
  return (
    <div>
      <label className="form-label" htmlFor={name}>
        {label}
      </label>
      <div className="password-control">
        <input
          id={name}
          name={name}
          autoComplete={current ? "current-password" : "new-password"}
          className="form-control"
          type={reveal ? "text" : "password"}
          minLength={current ? undefined : 12}
          maxLength={128}
          required
          aria-invalid={!!error}
          aria-describedby={error ? `${name}-error` : undefined}
        />
        <button
          type="button"
          aria-label={`${reveal ? "Ẩn" : "Hiện"} ${label.toLowerCase()}`}
          onClick={() => setReveal(!reveal)}
        >
          <Eye size={18} />
        </button>
      </div>
      <FieldError id={name} error={error} />
    </div>
  );
}

export function AccountManagementForms({
  account,
}: {
  account: AdminAccountProfile;
}) {
  const [password, setPassword] = useState(false);
  const [version, setVersion] = useState(0);
  const [security, change, changing] = useActionState(
    changeAccountPasswordAction,
    {},
  );
  const initials = account.name
    .trim()
    .split(/\s+/)
    .filter((_, i, parts) => i === 0 || i === parts.length - 1)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  return (
    <div className="account-grid">
      <aside className="card identity">
        <div className="card-body">
          <span className="avatar" aria-hidden="true">
            {initials}
          </span>
          <div>
            <h2>{account.name}</h2>
            <p className="muted">@{account.username}</p>
          </div>
        </div>
        <div className="account-nav">
          <button
            className="btn"
            type="button"
            disabled={changing}
            aria-pressed={!password}
            onClick={() => setPassword(false)}
          >
            <IconUser size={18} />
            Hồ sơ
          </button>
          <button
            className="btn"
            type="button"
            aria-pressed={password}
            onClick={() => setPassword(true)}
          >
            <IconLock size={18} />
            Mật khẩu
          </button>
        </div>
        <div className="card-footer" style={{ justifyContent: "center" }}>
          <span className="muted inline-icon">
            <IconCalendar size={16} />
            Ngày tạo {adminDate(account.createdAt)}
          </span>
        </div>
      </aside>
      <div hidden={password}>
        <ProfileForm
          key={version}
          account={account}
          reset={() => setVersion((n) => n + 1)}
        />
      </div>
      {password && (
        <form action={change} className="card" noValidate>
          <div className="card-header">
            <h2 className="card-title">Đổi mật khẩu</h2>
          </div>
          <fieldset disabled={changing} className="card-body stack">
            <Notice error={security.message} />
            <PasswordField
              name="currentPassword"
              label="Mật khẩu hiện tại"
              error={security.fieldErrors?.currentPassword}
            />
            <div className="pair">
              <PasswordField
                name="newPassword"
                label="Mật khẩu mới"
                error={security.fieldErrors?.newPassword}
              />
              <PasswordField
                name="confirmPassword"
                label="Xác nhận mật khẩu mới"
                error={security.fieldErrors?.confirmPassword}
              />
            </div>
            <p className="form-hint">
              Dùng từ 12 đến 128 ký tự. Sau khi đổi mật khẩu, bạn sẽ cần đăng
              nhập lại.
            </p>
          </fieldset>
          <div className="card-footer">
            <button
              type="button"
              className="btn"
              disabled={changing}
              onClick={() => setPassword(false)}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={changing}
            >
              <IconLock size={18} />
              {changing ? "Đang đổi…" : "Đổi mật khẩu"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function ProfileForm({
  account,
  reset,
}: {
  account: AdminAccountProfile;
  reset: () => void;
}) {
  const [profile, save, saving] = useActionState(
    updateAccountProfileAction,
    {},
  );
  return (
    <form className="card" action={save} noValidate>
      <div className="card-header">
        <h2 className="card-title">Thông tin cá nhân</h2>
      </div>
      <fieldset disabled={saving} className="card-body stack">
        <Notice error={profile.message} message={profile.success} />
        <div className="pair">
          {fields.map(({ key, label, type, auto, limit, placeholder }) => {
            const error = profile.fieldErrors?.[key];
            const attrs = {
              id: key,
              name: key,
              autoComplete: auto,
              defaultValue: profile.values?.[key] ?? account[key] ?? "",
              className: "form-control",
              maxLength: limit,
              placeholder,
              "aria-invalid": !!error,
              "aria-describedby": error ? `${key}-error` : undefined,
            };
            return (
              <div
                key={key}
                style={
                  key === "address" || key === "name"
                    ? { gridColumn: "1/-1" }
                    : undefined
                }
              >
                <label
                  htmlFor={key}
                  className={
                    key === "name" ? "form-label required" : "form-label"
                  }
                >
                  {label}
                </label>
                {key === "address" ? (
                  <textarea {...attrs} rows={3} />
                ) : (
                  <input {...attrs} type={type} required={key === "name"} />
                )}
                <FieldError id={key} error={error} />
              </div>
            );
          })}
        </div>
      </fieldset>
      <div className="card-footer">
        <button className="btn" type="button" disabled={saving} onClick={reset}>
          Đặt lại
        </button>
        <button className="btn btn-primary" disabled={saving} type="submit">
          <IconDeviceFloppy size={18} />
          {saving ? "Đang lưu…" : "Lưu thay đổi"}
        </button>
      </div>
    </form>
  );
}
