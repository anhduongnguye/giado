import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

let client: SupabaseClient<Database> | undefined;

export function getSupabaseClient() {
  if (client) return client;

  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_PUBLISHABLE_KEY?.trim();
  const allowDemo =
    process.env.NODE_ENV === "development" ||
    process.env.STORE_DEMO_MODE === "true";

  if (allowDemo && !url && !key) {
    return null;
  }

  if (!url || !key) {
    throw new Error(
      "Thiếu cấu hình Supabase. Hãy đặt SUPABASE_URL và SUPABASE_PUBLISHABLE_KEY.",
    );
  }

  client = createClient<Database>(url, key, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });

  return client;
}
