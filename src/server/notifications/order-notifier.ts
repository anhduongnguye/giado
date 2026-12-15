import "server-only";
import { formatPrice } from "@/features/products/format-price";
import { escapeHtml, sendTelegramMessage } from "./telegram";

export type OrderNotification = {
  code: string;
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
