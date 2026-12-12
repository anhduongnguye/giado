import {
  clearDemoAdminSession,
  isSameOriginAdminRequest,
} from "@/server/admin/demo-admin.auth";

export async function POST(request: Request) {
  if (!isSameOriginAdminRequest(request))
    return new Response(null, { status: 403 });

  await clearDemoAdminSession();
  return new Response(null, {
    status: 303,
    headers: { Location: "/admin/dang-nhap" },
  });
}
