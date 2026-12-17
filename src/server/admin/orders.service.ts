import "server-only";

import {
  allowedNextOrderStatuses,
  type OrderStatus,
} from "@/features/orders/order.types";
import { hasAdminSession } from "@/server/admin/admin.auth";
import type { OrderScope } from "./order-period";
import {
  findOrderForAdminById,
  listOrdersForAdmin,
  updateOrderStatus,
} from "./orders.repository";

export async function getAdminOrders(scope?: OrderScope) {
  if (!(await hasAdminSession())) return null;
  return listOrdersForAdmin(scope);
}

export async function getAdminOrderById(id: string) {
  if (!(await hasAdminSession())) return undefined;
  return findOrderForAdminById(id);
}

export async function setAdminOrderStatus(id: string, nextStatus: OrderStatus) {
  if (!(await hasAdminSession())) return undefined;

  const order = await findOrderForAdminById(id);
  if (!order) return null;
  if (!allowedNextOrderStatuses[order.status].includes(nextStatus)) {
    return false;
  }

  return updateOrderStatus(id, order.status, nextStatus);
}
