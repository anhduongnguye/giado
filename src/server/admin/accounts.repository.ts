import "server-only";

import type { AccountProfileValues } from "@/features/admin-account/account.types";
import { getPrivilegedSupabaseClient } from "@/server/db/client";

const accountProfileColumns =
  "id, username, display_name, phone, email, address, created_at";

export async function findActiveAccountByUsername(username: string) {
  const { data, error } = await getPrivilegedSupabaseClient()
    .from("accounts")
    .select("username, password")
    .eq("username", username)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    throw new Error("Không thể truy vấn tài khoản quản trị.", { cause: error });
  }

  return data;
}

export async function findActiveAccountProfileByUsername(username: string) {
  const { data, error } = await getPrivilegedSupabaseClient()
    .from("accounts")
    .select(accountProfileColumns)
    .eq("username", username)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    throw new Error("Không thể tải hồ sơ quản trị.", { cause: error });
  }
  return data;
}

export async function findAccountPasswordById(id: string) {
  const { data, error } = await getPrivilegedSupabaseClient()
    .from("accounts")
    .select("id, username, password")
    .eq("id", id)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    throw new Error("Không thể kiểm tra mật khẩu quản trị.", { cause: error });
  }
  return data;
}

export async function updateAccountProfile(
  id: string,
  profile: AccountProfileValues,
) {
  const { data, error } = await getPrivilegedSupabaseClient()
    .from("accounts")
    .update({
      display_name: profile.displayName,
      phone: profile.phone || null,
      email: profile.email || null,
      address: profile.address,
    })
    .eq("id", id)
    .eq("is_active", true)
    .select(accountProfileColumns)
    .maybeSingle();

  if (error) {
    throw new Error("Không thể cập nhật hồ sơ quản trị.", { cause: error });
  }
  return data;
}

export async function updateAccountPassword(id: string, password: string) {
  const { data, error } = await getPrivilegedSupabaseClient()
    .from("accounts")
    .update({ password })
    .eq("id", id)
    .eq("is_active", true)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error("Không thể đổi mật khẩu quản trị.", { cause: error });
  }
  return data !== null;
}
