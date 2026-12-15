"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { hasAdminSession } from "@/server/admin/admin.auth";
import { setAdminProductActive } from "@/server/admin/admin-products.service";

const idPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function setProductStatusAction(formData: FormData) {
  if (!(await hasAdminSession())) redirect("/admin/dang-nhap");

  const id = formData.get("productId");
  const isActive = formData.get("isActive");
  if (
    typeof id !== "string" ||
    !idPattern.test(id) ||
    (isActive !== "true" && isActive !== "false")
  ) {
    redirect("/admin/san-pham");
  }

  const product = await setAdminProductActive(id, isActive === "true");
  if (product === undefined) redirect("/admin/dang-nhap");
  if (!product) redirect("/admin/san-pham");

  revalidatePath("/admin/san-pham");
  revalidatePath("/san-pham");
  revalidatePath(`/san-pham/${product.slug}`);
  revalidatePath("/");
  redirect(`/admin/san-pham/${product.id}`);
}
