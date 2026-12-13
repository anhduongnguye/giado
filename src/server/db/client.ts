import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

let publicClient: SupabaseClient<Database> | undefined;
let privilegedClient: SupabaseClient<Database> | undefined;

function createDatabaseClient(key: string) {
  const url = process.env.SUPABASE_URL?.trim();
  if (!url) throw new Error("Thiếu cấu hình SUPABASE_URL.");

  return createClient<Database>(url, key, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });
}

export function getSupabaseClient() {
  if (publicClient) return publicClient;

  const key = process.env.SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!key?.startsWith("sb_publishable_")) {
    throw new Error("Thiếu cấu hình SUPABASE_PUBLISHABLE_KEY hợp lệ.");
  }

  publicClient = createDatabaseClient(key);
  return publicClient;
}

export function getPrivilegedSupabaseClient() {
  if (privilegedClient) return privilegedClient;

  const key = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!key?.startsWith("sb_secret_")) {
    throw new Error("Thiếu cấu hình SUPABASE_SECRET_KEY hợp lệ.");
  }

  privilegedClient = createDatabaseClient(key);
  return privilegedClient;
}
