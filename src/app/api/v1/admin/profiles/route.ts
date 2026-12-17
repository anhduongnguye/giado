import { revalidatePath } from "next/cache";
import { contactKeys, parseContacts } from "@/features/store/contact-profile";
import { isSameOriginAdminRequest } from "@/server/admin/admin.auth";
import {
  deleteProfile,
  readProfile,
  saveProfile,
} from "@/server/store/contact.repository";
import { authorizedAdminResponse } from "../authorize";

function reply(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
async function handle(request: Request) {
  const method = request.method;
  if (method !== "GET" && !isSameOriginAdminRequest(request))
    return reply({ message: "Yêu cầu không hợp lệ." }, 403);
  const denied = await authorizedAdminResponse();
  if (denied) return denied;
  try {
    if (method === "GET") return reply({ data: await readProfile() });
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body))
      return reply({ message: "Dữ liệu không hợp lệ." }, 400);
    const current = method === "POST" ? null : await readProfile();
    const conflict = () =>
      reply({ message: "Hồ sơ đã thay đổi. Hãy tải lại trang." }, 409);
    if (method !== "POST" && (!current || current.id !== body.id))
      return conflict();
    if (method === "DELETE") {
      if (!(await deleteProfile(body.id))) return conflict();
      revalidatePath("/", "layout");
      return reply({ data: null });
    }
    const { values, errors } = parseContacts(body, current ?? undefined);
    if (Object.keys(errors).length)
      return reply(
        { message: "Kiểm tra lại các trường được đánh dấu.", errors },
        400,
      );
    if (
      !contactKeys.some((key) => Object.hasOwn(body, key)) ||
      !Object.values(values).some(Boolean)
    )
      return reply(
        { message: "Vui lòng nhập ít nhất một thông tin liên hệ." },
        400,
      );
    const data = await saveProfile(values, current?.id);
    if (!data) return conflict();
    revalidatePath("/", "layout");
    return reply({ data }, method === "POST" ? 201 : 200);
  } catch {
    return reply(
      { message: "Không thể xử lý thông tin cửa hàng. Vui lòng thử lại." },
      500,
    );
  }
}

export { handle as GET, handle as POST, handle as PATCH, handle as DELETE };
