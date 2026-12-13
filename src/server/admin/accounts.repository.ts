import "server-only";

import { getPrivilegedSupabaseClient } from "@/server/db/client";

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
