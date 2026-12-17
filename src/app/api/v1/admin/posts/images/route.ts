import { isSameOriginAdminRequest } from "@/server/admin/admin.auth";
import { imageStore } from "@/server/storage/images";
import { authorizedAdminResponse } from "../../authorize";

export async function POST(request: Request) {
  if (!isSameOriginAdminRequest(request))
    return new Response(null, { status: 403 });
  const denied = await authorizedAdminResponse();
  if (denied) return denied;
  if (Number(request.headers.get("content-length")) > 2200000)
    return new Response(null, { status: 413 });
  const form = await request.formData().catch(() => null);
  const file = form?.get("image");
  if (!(file instanceof File)) return new Response(null, { status: 400 });
  try {
    const url = await imageStore("posts").upload("content", file);
    return Response.json({ url }, { status: 201 });
  } catch {
    return Response.json(
      { message: "Không thể tải ảnh lên." },
      { status: 400 },
    );
  }
}
