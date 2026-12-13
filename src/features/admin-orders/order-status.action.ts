"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { OrderStatus } from "@/features/orders/order.types";
import { hasAdminSession } from "@/server/admin/admin.auth";
import { setAdminOrderStatus } from "@/server/admin/orders.service";

const orderIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const statuses = new Set<OrderStatus>([
  "pending",
  "confirmed",
  "shipping",
  "completed",
  "cancelled",
]);

export async function updateOrderStatusAction(formData: FormData) {
  if (!(await hasAdminSession())) redirect("/admin/dang-nhap");

  const id = formData.get("orderId");
  const status = formData.get("status");
  if (
    typeof id !== "string" ||
    !orderIdPattern.test(id) ||
    typeof status !== "string" ||
    !statuses.has(status as OrderStatus)
  ) {
    redirect("/admin/don-hang?loi=yeu-cau-khong-hop-le");
  }

  let updated: Awaited<ReturnType<typeof setAdminOrderStatus>>;
  try {
    updated = await setAdminOrderStatus(id, status as OrderStatus);
  } catch (error) {
    console.error("Admin order status update failed", error);
    redirect(`/admin/don-hang/${id}?loi=khong-the-cap-nhat`);
  }
  if (updated === undefined) redirect("/admin/dang-nhap");
  if (updated !== true)
    redirect(`/admin/don-hang/${id}?loi=khong-the-cap-nhat`);

  revalidatePath("/admin/don-hang");
  revalidatePath(`/admin/don-hang/${id}`);
  redirect(`/admin/don-hang/${id}?thong-bao=da-cap-nhat`);
}
