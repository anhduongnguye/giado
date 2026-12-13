"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ProductCategoryFormState } from "@/features/admin-product-categories/product-category-form.types";
import { slugifyProductCategory } from "@/features/products/product-categories";
import {
  createAdminProductCategory,
  updateAdminProductCategory,
} from "@/server/admin/admin-product-categories.service";
import { hasAdminSession } from "@/server/admin/admin.auth";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function readText(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value : "";
}

function refreshCategoryPages() {
  revalidatePath("/admin/danh-muc");
  revalidatePath("/admin/san-pham");
  revalidatePath("/san-pham");
  revalidatePath("/san-pham/[slug]", "page");
  revalidatePath("/danh-muc/[slug]", "page");
  revalidatePath("/");
}

export async function saveProductCategoryAction(
  _previousState: ProductCategoryFormState,
  formData: FormData,
): Promise<ProductCategoryFormState> {
  if (!(await hasAdminSession())) redirect("/admin/dang-nhap");

  const categorySlug = readText(formData.get("categorySlug"));
  const values = {
    name: readText(formData.get("name")),
    description: readText(formData.get("description")),
    label: readText(formData.get("label")),
    sortOrder: readText(formData.get("sortOrder")),
    isActive: formData.get("isActive") === "on",
  };
  const fieldErrors: NonNullable<ProductCategoryFormState["fieldErrors"]> = {};

  if (!values.name.trim()) fieldErrors.name = "Vui lòng nhập tên danh mục.";
  else if (values.name.length > 120) {
    fieldErrors.name = "Tên danh mục tối đa 120 ký tự.";
  }
  if (values.description.length > 500) {
    fieldErrors.description = "Mô tả tối đa 500 ký tự.";
  }
  if (!values.label.trim()) fieldErrors.label = "Vui lòng nhập nhãn hiển thị.";
  else if (values.label.length > 60) {
    fieldErrors.label = "Nhãn hiển thị tối đa 60 ký tự.";
  }
  if (!/^\d+$/.test(values.sortOrder) || Number(values.sortOrder) > 9999) {
    fieldErrors.sortOrder = "Thứ tự cần là số nguyên từ 0 đến 9999.";
  }

  const baseSlug = slugifyProductCategory(values.name);
  if (!baseSlug && !fieldErrors.name) {
    fieldErrors.name = "Tên danh mục cần có chữ cái hoặc số.";
  }
  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors, values };
  }

  const input = {
    name: values.name.trim(),
    description: values.description.trim(),
    label: values.label.trim(),
    sortOrder: Number(values.sortOrder),
    isActive: values.isActive,
  };

  if (categorySlug) {
    if (!slugPattern.test(categorySlug) || categorySlug.length > 120) {
      return { message: "Đường dẫn danh mục chưa hợp lệ.", values };
    }
    const category = await updateAdminProductCategory(categorySlug, input);
    if (category === undefined) redirect("/admin/dang-nhap");
    if (!category) return { message: "Không tìm thấy danh mục.", values };
    refreshCategoryPages();
    redirect(`/admin/danh-muc/${category.slug}`);
  }

  let slug =
    baseSlug === "them" ? `${baseSlug}-${randomUUID().slice(0, 6)}` : baseSlug;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const result = await createAdminProductCategory({ ...input, slug });
    if (!result) redirect("/admin/dang-nhap");
    if (result.ok) {
      refreshCategoryPages();
      redirect(`/admin/danh-muc/${slug}`);
    }
    if (result.reason !== "slug-taken") {
      return { message: "Chưa thể lưu danh mục. Vui lòng thử lại.", values };
    }
    const suffix = randomUUID().slice(0, 6);
    slug = `${baseSlug.slice(0, 112).replace(/-+$/g, "")}-${suffix}`;
  }

  return { message: "Chưa thể tạo đường dẫn cho danh mục.", values };
}
