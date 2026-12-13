import type {
  OrderLineSnapshot,
  OrderStatus,
} from "@/features/orders/order.types";

export type { OrderStatus } from "@/features/orders/order.types";

export const MAX_ORDER_ITEM_COUNT = 50;
export const MAX_ORDER_ITEM_QUANTITY = 99;
export const MAX_ORDER_NOTE_LENGTH = 1_000;
export const MAX_ORDER_TOTAL = Number.MAX_SAFE_INTEGER;

export type OrderConfirmationItem = OrderLineSnapshot;

export type OrderConfirmation = {
  code: string;
  status: OrderStatus;
  total: number;
  items: OrderConfirmationItem[];
};

export type OrderResponse = { data: OrderConfirmation } | { message: string };
