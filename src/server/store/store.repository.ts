import "server-only";
import { getSupabaseClient } from "@/server/db/client";

const demoProfile = {
  name: "Giá đỡ điện thoại",
  description: "Giá đỡ điện thoại cho bàn làm việc, góc học tập và không gian tại nhà.",
};

export async function findStoreProfile(slug: string) {
  const supabase = getSupabaseClient();

  if (!supabase) return slug === "main" ? demoProfile : null;

  const { data, error } = await supabase
    .from("store_profiles")
    .select("name, description")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error("Không thể truy vấn thông tin cửa hàng.", { cause: error });
  }

  return data;
}
