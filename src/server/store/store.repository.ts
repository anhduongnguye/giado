import "server-only";
import { getSupabaseClient } from "@/server/db/client";

export async function findStoreProfile(slug: string) {
  const { data, error } = await getSupabaseClient()
    .from("store_profiles")
    .select("name, description")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error("Không thể truy vấn thông tin cửa hàng.", { cause: error });
  }

  return data;
}
