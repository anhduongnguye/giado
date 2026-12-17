import {
  type OrderStatus,
  orderStatusLabels,
} from "@/features/orders/order.types";
export function OrderBadge({ status }: { status: OrderStatus }) {
  return (
    <span className="status" data-tone={status}>
      <span className="status-dot" />
      {orderStatusLabels[status]}
    </span>
  );
}
export function orderTime(value: string) {
  return new Date(value).toLocaleTimeString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
}
