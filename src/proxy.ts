import { type NextRequest, NextResponse } from "next/server";
import {
  DEMO_ADMIN_COOKIE,
  verifyDemoAdminSession,
} from "@/server/admin/demo-admin.auth";

export async function proxy(request: NextRequest) {
  const isLoginPage = request.nextUrl.pathname === "/admin/dang-nhap";
  const authenticated = await verifyDemoAdminSession(
    request.cookies.get(DEMO_ADMIN_COOKIE)?.value,
  );

  if (isLoginPage && authenticated) {
    return NextResponse.redirect(new URL("/admin/san-pham", request.url));
  }

  if (!isLoginPage && !authenticated) {
    return NextResponse.redirect(new URL("/admin/dang-nhap", request.url));
  }

  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
