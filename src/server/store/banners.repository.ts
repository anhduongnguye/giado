import "server-only";
import type { Banner } from "@/features/store/banner";
import {
  getPrivilegedSupabaseClient,
  getSupabaseClient,
} from "@/server/db/client";
import { imageStore } from "@/server/storage/images";

export async function activeBanners() {
  const { data, error } = await getSupabaseClient()
    .from("banners")
    .select("position,image,pre_title,title,description")
    .eq("is_active", true)
    .order("position");
  if (error) throw error;
  return data;
}

function banners() {
  return getPrivilegedSupabaseClient().from("banners");
}

export async function listBanners() {
  const { data, error } = await banners().select("*").order("position");
  if (error) throw error;
  return data;
}

export async function deleteBanner(current: Banner) {
  const { data, error } = await banners()
    .delete()
    .eq("position", current.position)
    .eq("revision", current.revision)
    .select("position")
    .maybeSingle();
  if (error) throw error;
  if (!data) return false;
  await imageStore("banners").remove(current.image);
  return true;
}

export async function saveBanner(
  input: Omit<Banner, "revision" | "image">,
  current: Banner | undefined,
  file: File | null,
) {
  const images = imageStore("banners");
  const image = file
    ? await images.upload(String(input.position), file)
    : current?.image;
  if (!image) throw new Error("Missing image");
  const row = { ...input, image, revision: crypto.randomUUID() };
  const query = current
    ? banners()
        .update(row)
        .eq("position", input.position)
        .eq("revision", current.revision)
    : banners().insert(row);
  const { data, error } = await query.select("*").maybeSingle();
  let saved = data;
  // Verify an uncertain write before deleting either image.
  if (error && error.code !== "23505") {
    const latest = (await listBanners()).find(
      (item) => item.position === input.position,
    );
    if (latest?.revision === row.revision) saved = latest;
    else {
      if (file && latest?.image !== image) await images.remove(image);
      throw error;
    }
  }
  if (!saved) {
    if (file) await images.remove(image);
    return null;
  }
  if (file && current) await images.remove(current.image);
  return saved;
}
