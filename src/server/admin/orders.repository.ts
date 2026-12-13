import "server-only";

import type {
  AdminOrder,
  AdminOrderItem,
  OrderStatus,
} from "@/features/orders/order.types";
import { getPrivilegedSupabaseClient } from "@/server/db/client";

const orderColumns =
  "id, code, status, created_at, full_name, phone, address, note, total, order_items(id, product_id, product_slug, product_name, unit_price, quantity, line_total)";

function toAdminOrder(row: {
  id: string;
  code: string;
  status: OrderStatus;
  created_at: string;
  full_name: string;
  phone: string;
  address: string;
  note: string;
  total: number;
  order_items: {
    id: string;
    product_id: string | null;
    product_slug: string;
    product_name: string;
    unit_price: number;
    quantity: number;
    line_total: number;
  }[];
}): AdminOrder {
  const items: AdminOrderItem[] = row.order_items.map((item) => ({
    id: item.id,
    productId: item.product_id,
    productSlug: item.product_slug,
    productName: item.product_name,
    unitPrice: item.unit_price,
    quantity: item.quantity,
    lineTotal: item.line_total,
  }));

  return {
    id: row.id,
    code: row.code,
    status: row.status,
    createdAt: row.created_at,
    fullName: row.full_name,
    phone: row.phone,
    address: row.address,
    note: row.note,
    total: row.total,
    items,
  };
}

export async function listOrdersForAdmin() {
  const { data, error } = await getPrivilegedSupabaseClient()
    .from("orders")
    .select(orderColumns)
    .order("created_at", { ascending: false })
    .limit(100);

  if (error)
    throw new Error("Không thể tải danh sách đơn hàng.", { cause: error });
  return data.map(toAdminOrder);
}

export async function findOrderForAdminById(id: string) {
  const { data, error } = await getPrivilegedSupabaseClient()
    .from("orders")
    .select(orderColumns)
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error("Không thể tải đơn hàng.", { cause: error });
  return data ? toAdminOrder(data) : null;
}

export async function updateOrderStatus(
  id: string,
  currentStatus: OrderStatus,
  nextStatus: OrderStatus,
) {
  const { data, error } = await getPrivilegedSupabaseClient()
    .from("orders")
    .update({ status: nextStatus })
    .eq("id", id)
    .eq("status", currentStatus)
    .select("id")
    .maybeSingle();

  if (error)
    throw new Error("Không thể cập nhật trạng thái đơn hàng.", {
      cause: error,
    });
  return data !== null;
}
