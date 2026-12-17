import { IconAlertCircle, IconArrowLeft, IconCheck } from "@tabler/icons-react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import "./admin-tabler.scss";
import "./workspace.scss";

export function Workspace({
  title,
  actions,
  back,
  children,
}: {
  title: string;
  actions?: ReactNode;
  back?: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <div className="admin-tabler workspace">
      {back && (
        <Link href={back.href} className="back">
          <IconArrowLeft size={17} />
          {back.label}
        </Link>
      )}
      <header className="workspace-heading">
        <h1 className="page-title">{title}</h1>
        {actions}
      </header>
      {children}
    </div>
  );
}
export function Notice({
  error,
  message,
}: {
  error?: string;
  message?: string;
}) {
  if (!error && !message) return null;
  return (
    <div
      role={error ? "alert" : "status"}
      className={error ? "alert alert-danger" : "alert alert-success"}
    >
      {error ? <IconAlertCircle size={18} /> : <IconCheck size={18} />}
      {error || message}
    </div>
  );
}
export function Visibility({
  active,
  children,
}: {
  active: boolean;
  children: ReactNode;
}) {
  return (
    <span className="status" data-active={active}>
      <span className="status-dot" />
      {children}
    </span>
  );
}
export function Switch({
  label,
  ...input
}: { label: string } & ComponentProps<"input">) {
  return (
    <label className="form-check form-switch">
      <input {...input} type="checkbox" className="form-check-input" />
      <span>{label}</span>
    </label>
  );
}
export function FieldError({ id, error }: { id: string; error?: string }) {
  return error ? (
    <p className="invalid-feedback" role="alert" id={`${id}-error`}>
      {error}
    </p>
  ) : null;
}
export function adminDate(value: string) {
  return new Date(value).toLocaleDateString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}
