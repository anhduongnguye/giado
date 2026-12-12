import { getAdminDemoProducts } from "@/server/admin/admin-products.service";

export async function GET() {
  const products = await getAdminDemoProducts();
  const headers = { "Cache-Control": "private, no-store" };

  if (!products) {
    return Response.json(
      { message: "Vui lòng đăng nhập quản trị." },
      { status: 401, headers },
    );
  }

  return Response.json({ data: products }, { headers });
}
