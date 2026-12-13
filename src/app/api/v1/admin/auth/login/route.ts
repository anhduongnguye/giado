import {
  isSameOriginAdminRequest,
  startAdminSession,
} from "@/server/admin/admin.auth";

export async function POST(request: Request) {
  if (!isSameOriginAdminRequest(request))
    return new Response(null, { status: 403 });

  const fields = await request.formData().catch(() => null);
  const result = await startAdminSession(
    fields?.get("username") ?? fields?.get("email") ?? null,
    fields?.get("password") ?? null,
    fields?.get("rememberLogin") === "on",
  );
  const location =
    result === "authenticated"
      ? "/admin/san-pham"
      : `/admin/dang-nhap?loi=${result === "unavailable" ? "unavailable" : result}`;

  return new Response(null, {
    status: 303,
    headers: { Location: location, "Cache-Control": "no-store" },
  });
}
