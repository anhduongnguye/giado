import { createOrder } from "@/server/orders/orders.service";

const headers = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  const input: unknown = await request.json().catch(() => null);
  try {
    const { body, status } = await createOrder(input);
    return Response.json(body, { status, headers });
  } catch (error) {
    console.error(
      "Could not submit order",
      error instanceof Error ? error.name : "Unknown error",
    );
    return Response.json(
      { message: "Chưa thể tiếp nhận đơn hàng. Vui lòng thử lại." },
      { status: 503, headers },
    );
  }
}
