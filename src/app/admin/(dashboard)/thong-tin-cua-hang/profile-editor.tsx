"use client";
import {
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandX,
  IconBrandYoutube,
  IconBuildingStore,
  IconDeviceFloppy,
  IconMail,
  IconMapPin,
  IconMessageCircle,
  IconPencil,
  IconPhone,
  IconPlus,
  IconTrash,
} from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { FieldError, Notice } from "@/components/admin/workspace";
import {
  type ContactKey,
  type ContactProfile,
  labels,
  phoneHref,
  socialKeys,
} from "@/features/store/contact-profile";

const sections = [
  { title: "Liên hệ", keys: ["email", "phone", "address"] },
  { title: "Mạng xã hội", keys: socialKeys },
] as const;
const hints = {
  email: "Email liên hệ",
  phone: "Số điện thoại tư vấn",
  address: "Số nhà, đường, phường, tỉnh hoặc thành phố",
  facebook: "https://www.facebook.com/…",
  zalo: "Số điện thoại hoặc https://zalo.me/…",
  twitter: "https://x.com/…",
  youtube: "https://www.youtube.com/@…",
  instagram: "https://www.instagram.com/…",
};
const icons = {
  email: IconMail,
  phone: IconPhone,
  address: IconMapPin,
  facebook: IconBrandFacebook,
  instagram: IconBrandInstagram,
  youtube: IconBrandYoutube,
  twitter: IconBrandX,
  zalo: IconMessageCircle,
};
export function ProfileEditor({ initial }: { initial: ContactProfile | null }) {
  const router = useRouter();
  const [profile, setProfile] = useState(initial);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [failure, setFailure] = useState("");
  const [errors, setErrors] = useState<Partial<Record<ContactKey, string>>>({});
  function changeMode(edit: boolean) {
    setEditing(edit);
    setFailure("");
    setErrors({});
    setMessage("");
  }
  async function send(
    method: "POST" | "PATCH" | "DELETE",
    body: Record<string, unknown>,
  ) {
    setBusy(true);
    setFailure("");
    setMessage("");
    setErrors({});
    try {
      const response = await fetch("/api/v1/admin/profiles", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, id: profile?.id }),
      });
      const result = await response.json();
      if (!response.ok) {
        setErrors(result.errors ?? {});
        setFailure(result.message);
        return;
      }
      setProfile(result.data);
      changeMode(false);
      setMessage(
        method === "DELETE"
          ? "Đã xóa thông tin liên hệ."
          : "Đã lưu thông tin cửa hàng.",
      );
      router.refresh();
    } catch {
      setFailure("Không thể kết nối. Vui lòng thử lại.");
    } finally {
      setBusy(false);
    }
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing || busy) return;
    void send(
      profile ? "PATCH" : "POST",
      Object.fromEntries(new FormData(e.currentTarget)),
    );
  }
  return (
    <form onSubmit={submit} className="card" noValidate>
      <div className="card-header">
        <h2 className="card-title">
          {editing ? "Chỉnh sửa thông tin" : "Thông tin liên hệ"}
        </h2>
        {profile && !editing && (
          <button
            key="edit"
            disabled={busy}
            type="button"
            className="btn"
            onClick={() => changeMode(true)}
          >
            <IconPencil size={17} />
            Chỉnh sửa
          </button>
        )}
      </div>
      <div className="card-body stack">
        <Notice message={message} error={failure} />
        {!editing && !profile ? (
          <div className="empty">
            <IconBuildingStore size={38} stroke={1.5} />
            <h3 className="empty-title">Chưa có thông tin liên hệ</h3>
            <p>Thêm cách để khách hàng liên hệ với cửa hàng.</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => changeMode(true)}
            >
              <IconPlus size={17} />
              Thêm thông tin
            </button>
          </div>
        ) : (
          <>
            {editing && (
              <p className="muted">
                Nhập ít nhất một thông tin liên hệ. Các mục để trống sẽ được ẩn
                trên cửa hàng.
              </p>
            )}
            <div className="pair contact-sections">
              {sections.map(({ title, keys }) => (
                <section key={title}>
                  <h3 className="section-heading">{title}</h3>
                  {keys.map((key) => {
                    const Icon = icons[key],
                      value = profile?.[key];
                    const type =
                      key === "email"
                        ? "email"
                        : key === "phone"
                          ? "tel"
                          : key === "address" || key === "zalo"
                            ? "text"
                            : "url";
                    const href = !value
                      ? undefined
                      : key === "email"
                        ? `mailto:${value}`
                        : key === "phone"
                          ? phoneHref(value)
                          : key !== "address" && /^https?:\/\//i.test(value)
                            ? value
                            : undefined;
                    const props = {
                      name: key,
                      id: key,
                      disabled: busy,
                      defaultValue: value ?? "",
                      placeholder: hints[key],
                      className: "form-control",
                      "aria-invalid": !!errors[key],
                      "aria-describedby": errors[key]
                        ? `${key}-error`
                        : undefined,
                    };
                    return editing ? (
                      <div key={key} className="contact-edit">
                        <label className="form-label" htmlFor={key}>
                          {labels[key]}
                        </label>
                        {key === "address" ? (
                          <textarea {...props} rows={3} maxLength={500} />
                        ) : (
                          <input
                            {...props}
                            type={type}
                            maxLength={
                              key === "email"
                                ? 254
                                : key === "phone"
                                  ? 30
                                  : 2048
                            }
                          />
                        )}
                        <FieldError id={key} error={errors[key]} />
                      </div>
                    ) : (
                      <div className="contact-line" key={key}>
                        <span className="inline-icon">
                          <Icon size={18} stroke={1.7} />
                          {labels[key]}
                        </span>
                        {href ? (
                          <a href={href} target="_blank" rel="noreferrer">
                            {value}
                          </a>
                        ) : value ? (
                          <span>{value}</span>
                        ) : (
                          <span className="muted">Chưa thêm</span>
                        )}
                      </div>
                    );
                  })}
                </section>
              ))}
            </div>
          </>
        )}
      </div>
      {editing && (
        <div className="card-footer">
          {profile && (
            <button
              type="button"
              disabled={busy}
              className="btn btn-danger"
              style={{ marginRight: "auto" }}
              onClick={() => {
                if (
                  window.confirm(
                    "Xóa toàn bộ thông tin liên hệ và liên kết mạng xã hội khỏi cửa hàng? Thao tác này không thể hoàn tác.",
                  )
                )
                  void send("DELETE", {});
              }}
            >
              <IconTrash size={17} />
              Xóa thông tin
            </button>
          )}
          <button
            type="button"
            className="btn"
            disabled={busy}
            onClick={() => changeMode(false)}
          >
            Hủy
          </button>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            <IconDeviceFloppy size={17} />
            {busy ? "Đang lưu…" : profile ? "Lưu thay đổi" : "Tạo hồ sơ"}
          </button>
        </div>
      )}
    </form>
  );
}
