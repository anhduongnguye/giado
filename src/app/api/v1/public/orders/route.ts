import { after } from "next/server";
import { notifyOrder } from "@/server/notifications/order-notifier";
import { createOrder } from "@/server/orders/orders.service";

const headers = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return Response.json(
      { message: "Yêu cầu đặt hàng không hợp lệ." },
      { status: 403, headers },
    );
  }

  const input: unknown = await request.json().catch(() => null);
  try {
    const { body, status, notification } = await createOrder(input);
    if (notification) {
      after(() => notifyOrder(notification));
    }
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
