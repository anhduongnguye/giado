import {
  isSameOriginAdminRequest,
  startDemoAdminSession,
} from "@/server/admin/demo-admin.auth";

export async function POST(request: Request) {
  if (!isSameOriginAdminRequest(request))
    return new Response(null, { status: 403 });

  const fields = await request.formData().catch(() => null);
  const result = await startDemoAdminSession(
    fields?.get("email") ?? null,
    fields?.get("password") ?? null,
  );
  const location =
    result === "authenticated"
      ? "/admin/san-pham"
      : `/admin/dang-nhap?loi=${result}`;

  return new Response(null, { status: 303, headers: { Location: location } });
}
