import { listActiveProductsBySlugs } from "@/server/products/products.repository";

const headers = { "Cache-Control": "no-store" };
const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export async function GET(request: Request) {
  const rawSlugs = new URL(request.url).searchParams.get("slugs") ?? "";
  const slugs = [...new Set(rawSlugs ? rawSlugs.split(",") : [])];

  if (
    slugs.length > 50 ||
    slugs.some((slug) => slug.length > 120 || !slugPattern.test(slug))
  ) {
    return Response.json(
      { message: "Danh sách sản phẩm chưa hợp lệ." },
      { status: 400, headers },
    );
  }

  try {
    const products = await listActiveProductsBySlugs(slugs);
    return Response.json({ data: products }, { headers });
  } catch (error) {
    console.error(
      "Cart product lookup failed",
      error instanceof Error ? error.name : "Unknown error",
    );
    return Response.json(
      { message: "Chưa thể tải giá sản phẩm. Vui lòng thử lại." },
      { status: 503, headers },
    );
  }
}
