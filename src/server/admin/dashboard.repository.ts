import "server-only";

import type { OrderStatus } from "@/features/orders/order.types";
import { getPrivilegedSupabaseClient } from "@/server/db/client";
import { vietnamDay } from "./order-period";

export async function readAdminDashboardOverview() {
  const client = getPrivilegedSupabaseClient();
  const { start, end } = vietnamDay();
  const countOrders = () =>
    client.from("orders").select("id", { count: "exact", head: true });
  const [today, pending, shipping, recent] = await Promise.all([
    countOrders().gte("created_at", start).lt("created_at", end),
    countOrders().eq("status", "pending"),
    countOrders().eq("status", "shipping"),
    client
      .from("orders")
      .select("id,code,status,created_at,full_name,total")
      .order("created_at", { ascending: false })
      .order("id")
      .limit(5),
  ]);
  const error = today.error ?? pending.error ?? shipping.error ?? recent.error;
  if (error)
    throw new Error("Không thể tải thông tin tổng quan.", { cause: error });
  return {
    day: start,
    counts: {
      today: today.count ?? 0,
      pending: pending.count ?? 0,
      shipping: shipping.count ?? 0,
    },
    recentOrders: (recent.data ?? []).map((order) => ({
      ...order,
      status: order.status as OrderStatus,
    })),
  };
}
