import { createDemoOrder } from "@/server/orders/demo-order.service";

export async function POST(request: Request) {
  const input: unknown = await request.json().catch(() => null);
  const result = createDemoOrder(input);

  return Response.json(result, {
    status: "data" in result ? 201 : 400,
    headers: { "Cache-Control": "no-store" },
  });
}
