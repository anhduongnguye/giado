import type { Database } from "@/server/db/database.types";

export type ContactProfile = Database["public"]["Tables"]["profiles"]["Row"];
export const contactLabels = {
  email: "Email",
  phone: "Số điện thoại",
  address: "Địa chỉ",
};
export const socialLabels = {
  facebook: "Facebook",
  zalo: "Zalo",
  twitter: "Twitter / X",
  youtube: "YouTube",
  instagram: "Instagram",
};
export const labels = { ...contactLabels, ...socialLabels };
export type ContactKey = keyof typeof labels;
export type Contacts = Pick<ContactProfile, ContactKey>;
export const contactKeys = Object.keys(labels) as ContactKey[];
export const socialKeys = Object.keys(
  socialLabels,
) as (keyof typeof socialLabels)[];
const phonePattern = /^\+?[\d ().-]+$/;
export function phoneHref(phone?: string | null) {
  const digits = typeof phone === "string" ? phone.replace(/[^+\d]/g, "") : "";
  return digits ? `tel:${digits}` : undefined;
}

function validPhone(value: string) {
  return (
    phonePattern.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, ""))
  );
}

export function parseContacts(
  input: Record<string, unknown>,
  current?: Contacts,
) {
  const values = {} as Contacts;
  const errors: Partial<Record<ContactKey, string>> = {};
  for (const key of contactKeys) {
    const raw = Object.hasOwn(input, key) ? input[key] : current?.[key];
    values[key] = null;
    if (raw == null) continue;
    if (typeof raw !== "string") {
      errors[key] = "Giá trị không hợp lệ.";
      continue;
    }
    const value = raw.trim();
    if (!value) continue;
    values[key] = value;
    if (key === "email") {
      if (value.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
        errors[key] = "Nhập email hợp lệ.";
    } else if (key === "phone") {
      if (value.length > 30 || !validPhone(value))
        errors[key] = "Nhập số điện thoại từ 7 đến 15 chữ số.";
    } else if (key === "address") {
      if (value.length > 500) errors[key] = "Địa chỉ tối đa 500 ký tự.";
    } else if (key === "zalo" && value.length <= 30 && validPhone(value)) {
      values[key] = `https://zalo.me/${value.replace(/\D/g, "")}`;
    } else {
      try {
        const url = new URL(value);
        if (
          !["https:", "http:"].includes(url.protocol) ||
          url.username ||
          url.password ||
          value.length > 2048
        )
          throw new Error();
        values[key] = url.href;
      } catch {
        errors[key] = "Nhập liên kết đầy đủ, bắt đầu bằng https://";
      }
    }
  }
  return { values, errors };
}
