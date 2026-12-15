import "server-only";

import type { OrderStatus } from "@/features/orders/order.types";
import { getPrivilegedSupabaseClient } from "@/server/db/client";

export async function readAdminDashboardOverview() {
  const client = getPrivilegedSupabaseClient();
  const [
    products,
    activeProducts,
    categories,
    activeCategories,
    orders,
    pendingOrders,
    recentOrders,
  ] = await Promise.all([
    client.from("products").select("id", { count: "exact", head: true }),
    client
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true),
    client
      .from("product_categories")
      .select("slug", { count: "exact", head: true }),
    client
      .from("product_categories")
      .select("slug", { count: "exact", head: true })
      .eq("is_active", true),
    client.from("orders").select("id", { count: "exact", head: true }),
    client
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    client
      .from("orders")
      .select("id, code, status, created_at, full_name, total")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const error =
    products.error ??
    activeProducts.error ??
    categories.error ??
    activeCategories.error ??
    orders.error ??
    pendingOrders.error ??
    recentOrders.error;
  if (error) {
    throw new Error("Không thể tải thông tin tổng quan.", { cause: error });
  }

  return {
    productCount: products.count ?? 0,
    activeProductCount: activeProducts.count ?? 0,
    categoryCount: categories.count ?? 0,
    activeCategoryCount: activeCategories.count ?? 0,
    orderCount: orders.count ?? 0,
    pendingOrderCount: pendingOrders.count ?? 0,
    recentOrders: (recentOrders.data ?? []).map((order) => ({
      id: order.id,
      code: order.code,
      status: order.status as OrderStatus,
      createdAt: order.created_at,
      fullName: order.full_name,
      total: order.total,
    })),
  };
}
