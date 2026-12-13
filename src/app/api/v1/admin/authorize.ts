import "server-only";

import { hasAdminSession } from "@/server/admin/admin.auth";

export async function authorizedAdminResponse() {
  if (await hasAdminSession()) return null;

  return Response.json(
    { message: "Vui lòng đăng nhập quản trị." },
    { status: 401, headers: { "Cache-Control": "private, no-store" } },
  );
}
