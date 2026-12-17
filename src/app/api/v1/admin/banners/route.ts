import { revalidatePath } from "next/cache";
import { bannerFields } from "@/features/store/banner";
import { isSameOriginAdminRequest } from "@/server/admin/admin.auth";
import {
  deleteBanner,
  listBanners,
  saveBanner,
} from "@/server/store/banners.repository";
import { authorizedAdminResponse } from "../authorize";

function reply(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
function conflict() {
  return reply(
    { message: "Banner đã thay đổi. Hãy tải lại trang trước khi chỉnh sửa." },
    409,
  );
}
async function handle(request: Request) {
  const method = request.method;
  if (method !== "GET" && !isSameOriginAdminRequest(request))
    return reply({ message: "Yêu cầu không hợp lệ." }, 403);
  const denied = await authorizedAdminResponse();
  if (denied) return denied;
  try {
    const items = await listBanners();
    if (method === "GET") return reply({ data: items });
    if (Number(request.headers.get("content-length")) > 2300000)
      return reply({ message: "Ảnh sau khi nén quá lớn." }, 413);
    const form = await request.formData().catch(() => null);
    const position = Number(form?.get("position"));
    if (!form || ![1, 2, 3].includes(position))
      return reply({ message: "Vị trí banner không hợp lệ." }, 400);
    const current = items.find((item) => item.position === position);
    if (
      method === "POST"
        ? !!current
        : !current || current.revision !== form.get("revision")
    )
      return conflict();
    let result = null;
    if (method === "DELETE") {
      if (!current || !(await deleteBanner(current))) return conflict();
    } else {
      const input = {
        position,
        pre_title: "",
        title: "",
        description: "",
        is_active: form.has("is_active")
          ? form.get("is_active") === "on"
          : (current?.is_active ?? true),
      };
      for (const { name, label, limit } of bannerFields) {
        const raw = form.get(name);
        if (raw === null && current) {
          input[name] = current[name];
          continue;
        }
        if (raw !== null && typeof raw !== "string")
          return reply({ message: "Nội dung không hợp lệ." }, 400);
        const value = (raw ?? "").replace(/\r\n?/g, "\n").trim();
        if (value.length > limit)
          return reply({ message: `${label} tối đa ${limit} ký tự.` }, 400);
        input[name] = value;
      }
      if (!input.title || input.title.split("\n").length > 3)
        return reply({ message: "Nhập tiêu đề lớn từ 1 đến 3 dòng." }, 400);
      const image = form.get("image");
      if (!current && !image)
        return reply({ message: "Vui lòng chọn ảnh banner." }, 400);
      if (
        image !== null &&
        (!(image instanceof File) ||
          image.type !== "image/webp" ||
          !image.size ||
          image.size > 2097152)
      )
        return reply(
          { message: "Ảnh cần là WebP tối đa 2 MB sau khi nén." },
          400,
        );
      result = await saveBanner(input, current, image);
      if (!result) return conflict();
    }
    revalidatePath("/");
    revalidatePath("/admin/thong-tin-cua-hang");
    return reply({ data: result }, method === "POST" ? 201 : 200);
  } catch {
    return reply({ message: "Không thể xử lý banner. Vui lòng thử lại." }, 500);
  }
}

export { handle as GET, handle as POST, handle as PATCH, handle as DELETE };
