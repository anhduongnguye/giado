import { revalidatePath } from "next/cache";
import { slugifyProductCategory } from "@/features/products/product-categories";
import { isSameOriginAdminRequest } from "@/server/admin/admin.auth";
import { getPrivilegedSupabaseClient } from "@/server/db/client";
import { validateContent } from "@/server/products/rich-text";
import { imageStore } from "@/server/storage/images";
import { authorizedAdminResponse } from "../authorize";

function invalid(message: string, status = 400) {
  return Response.json({ message }, { status });
}
async function write(request: Request) {
  if (!isSameOriginAdminRequest(request))
    return invalid("Yêu cầu không hợp lệ.", 403);
  const denied = await authorizedAdminResponse();
  if (denied) return denied;
  if (Number(request.headers.get("content-length")) > 3000000)
    return invalid("Bài viết quá lớn.", 413);
  const form = await request.formData().catch(() => null);
  if (!form) return invalid("Dữ liệu không hợp lệ.");
  const text = (key: string) => String(form.get(key) ?? "").trim();
  const db = getPrivilegedSupabaseClient();
  const id = text("id");
  const existing = id
    ? await db
        .from("posts")
        .select("slug,title,thumbnail")
        .eq("id", id)
        .maybeSingle()
    : null;
  const current = existing?.data;
  if (request.method !== "POST" && !current)
    return invalid("Không tìm thấy bài viết.", 404);
  if (request.method === "POST" && id) return invalid("Mã bài không hợp lệ.");
  const store = imageStore("posts");
  if (request.method === "DELETE") {
    const { data, error } = await db
      .from("posts")
      .delete()
      .eq("id", id)
      .select("thumbnail")
      .maybeSingle();
    if (error || !data) return invalid("Chưa xóa được bài viết.", 409);
    if (data.thumbnail) await store.remove(data.thumbnail);
  } else {
    const title = text("title");
    const category = text("category");
    const slug =
      current?.title === title ? current.slug : slugifyProductCategory(title);
    if (!slug || title.length > 200 || !category || category.length > 80)
      return invalid("Kiểm tra lại tiêu đề và danh mục.");
    const content = validateContent(text("content"));
    if (!content)
      return invalid(
        "Hãy nhập nội dung và hoàn tất việc chèn ảnh trước khi lưu.",
      );
    const file = form.get("thumbnail");
    let thumbnail = current?.thumbnail ?? null;
    if (text("remove") === "yes") thumbnail = null;
    if (file instanceof File) {
      try {
        thumbnail = await store.upload("thumbnails", file);
      } catch {
        return invalid("Không tải được ảnh đại diện.");
      }
    }
    const row = {
      slug,
      title,
      category,
      thumbnail,
      content,
      is_active: text("active") === "yes",
    };
    let query = current
      ? db.from("posts").update(row).eq("id", id)
      : db.from("posts").insert(row);
    if (current)
      query = current.thumbnail
        ? query.eq("thumbnail", current.thumbnail)
        : query.is("thumbnail", null);
    const { data, error } = await query.select("id").maybeSingle();
    if (error || !data) {
      if (file && thumbnail && (!error || error.code === "23505"))
        await store.remove(thumbnail);
      return invalid(
        error?.code === "23505"
          ? "Đường dẫn đã tồn tại. Hãy đổi tiêu đề."
          : "Không thể lưu. Hãy kiểm tra lại bài viết.",
        409,
      );
    }
    if (current?.thumbnail && current.thumbnail !== thumbnail)
      await store.remove(current.thumbnail);
  }
  revalidatePath("/", "layout");
  return Response.json({ ok: true });
}

export { write as POST, write as PATCH, write as DELETE };
