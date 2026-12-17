import type { Database } from "@/server/db/database.types";
export type Banner = Database["public"]["Tables"]["banners"]["Row"];
export type Slide = Omit<Banner, "revision" | "is_active">;
export const bannerFields = [
  { name: "pre_title", label: "Dòng đầu", limit: 60 },
  { name: "title", label: "Tiêu đề lớn", limit: 80 },
  { name: "description", label: "Mô tả nhỏ", limit: 200 },
] as const;
