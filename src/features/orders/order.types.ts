export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipping"
  | "completed"
  | "cancelled";

export type OrderLineSnapshot = {
  productSlug: string;
  variantId: string | null;
  sku: string | null;
  options: Record<string, string>;
  productName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
};

export type AdminOrderItem = OrderLineSnapshot & {
  id: string;
  productId: string | null;
};

export type AdminOrder = {
  id: string;
  code: string;
  status: OrderStatus;
  createdAt: string;
  fullName: string;
  phone: string;
  address: string;
  note: string;
  total: number;
  items: AdminOrderItem[];
};

export const orderStatusLabels: Record<OrderStatus, string> = {
  pending: "Mới tiếp nhận",
  confirmed: "Đã xác nhận",
  shipping: "Đang giao",
  completed: "Đã hoàn tất",
  cancelled: "Đã hủy",
};

export const allowedNextOrderStatuses: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["shipping", "cancelled"],
  shipping: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};
