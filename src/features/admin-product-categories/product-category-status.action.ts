"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { setAdminProductCategoryActive } from "@/server/admin/admin-product-categories.service";
import { hasAdminSession } from "@/server/admin/admin.auth";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function setProductCategoryStatusAction(formData: FormData) {
  if (!(await hasAdminSession())) redirect("/admin/dang-nhap");

  const slug = formData.get("categorySlug");
  const isActive = formData.get("isActive");
  if (
    typeof slug !== "string" ||
    slug.length > 120 ||
    !slugPattern.test(slug) ||
    (isActive !== "true" && isActive !== "false")
  ) {
    redirect("/admin/danh-muc");
  }

  const category = await setAdminProductCategoryActive(
    slug,
    isActive === "true",
  );
  if (category === undefined) redirect("/admin/dang-nhap");
  if (!category) redirect("/admin/danh-muc");

  revalidatePath("/admin/danh-muc");
  revalidatePath("/admin/san-pham");
  revalidatePath("/san-pham");
  revalidatePath("/san-pham/[slug]", "page");
  revalidatePath("/danh-muc/[slug]", "page");
  revalidatePath("/");
  redirect(`/admin/danh-muc/${category.slug}`);
}
