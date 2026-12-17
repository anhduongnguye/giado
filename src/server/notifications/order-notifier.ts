import "server-only";
import { formatPrice } from "@/features/products/format-price";
import { escapeHtml, sendTelegramMessage } from "./telegram";

export type OrderNotification = {
  code: string;
  items: import("@/features/orders/order.types").OrderLineSnapshot[];
  fullName: string;
  phone: string;
  address: string;
  note: string;
  quantity: number;
  total: number;
};

// place_order also returns successful confirmations for retried requests.
// This bounded cache suppresses repeat deliveries on the same worker.
const recentOrders = new Set<string>();

export async function notifyOrder(order: OrderNotification) {
  if (recentOrders.has(order.code)) return;
  const text = [
    "<b>Xin chúc mừng! Bạn vừa nhận được đơn hàng mới!</b>",
    `Mã đơn: <code>${escapeHtml(order.code)}</code>`,
    `${escapeHtml(order.fullName.replace(/\s+/g, " "))} · <code>${escapeHtml(order.phone)}</code>`,
    `${order.quantity} sản phẩm · <b>${formatPrice(order.total)}</b>`,
    ...order.items
      .map((item) =>
        escapeHtml(
          `${item.quantity} × ${item.productName} · ${Object.values(item.options).join(" / ")} [${item.sku ?? "—"}]`.slice(
            0,
            180,
          ),
        ),
      )
      .reduce<string[]>((out, line) => {
        if (out.join("\n").length + line.length < 2000) out.push(line);
        else if (out.at(-1) !== "…") out.push("…");
        return out;
      }, []),
    `Địa chỉ: ${escapeHtml(order.address)}`,
    order.note && `Ghi chú: ${escapeHtml(order.note)}`,
  ]
    .filter(Boolean)
    .join("\n");

  recentOrders.add(order.code);
  if (recentOrders.size > 500) {
    const oldest = recentOrders.values().next().value;
    if (oldest) recentOrders.delete(oldest);
  }
  if (!(await sendTelegramMessage(text))) {
    recentOrders.delete(order.code);
    console.error("Không gửi được thông báo đơn hàng Telegram", order.code);
  }
}
