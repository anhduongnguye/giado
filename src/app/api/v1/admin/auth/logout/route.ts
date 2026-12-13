import {
  clearAdminSession,
  isSameOriginAdminRequest,
} from "@/server/admin/admin.auth";

export async function POST(request: Request) {
  if (!isSameOriginAdminRequest(request))
    return new Response(null, { status: 403 });

  await clearAdminSession();
  return new Response(null, {
    status: 303,
    headers: { Location: "/admin/dang-nhap" },
  });
}
