"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ProductCategoryFormState } from "@/features/admin-product-categories/product-category-form.types";
import { slugifyProductCategory } from "@/features/products/product-categories";
import { hasAdminSession } from "@/server/admin/admin.auth";
import {
  createAdminProductCategory,
  updateAdminProductCategory,
} from "@/server/admin/admin-product-categories.service";

import { findCategoryByThumbnail } from "@/server/products/product-categories.repository";
import { imageStore } from "@/server/storage/images";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function readText(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value : "";
}

function refreshCategoryPages() {
  revalidatePath("/admin/danh-muc", "layout");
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
    priority: readText(formData.get("priority")),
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
  if (!/^\d+$/.test(values.priority) || Number(values.priority) > 9999) {
    fieldErrors.priority = "Thứ tự ưu tiên cần là số nguyên từ 0 đến 9999.";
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
    priority: Number(values.priority),
    isActive: values.isActive,
  };

  if (
    categorySlug &&
    (!slugPattern.test(categorySlug) || categorySlug.length > 120)
  ) {
    return { message: "Đường dẫn danh mục chưa hợp lệ.", values };
  }
  const file = formData.get("thumbnail");
  const removing = formData.get("removeThumbnail") === "on";
  const previous = readText(formData.get("previousThumbnail")) || null;
  const images = imageStore("product_categories");
  let slug =
    categorySlug ||
    (baseSlug === "them" ? `them-${randomUUID().slice(0, 6)}` : baseSlug);
  const failed = {
    message: "Chưa thể lưu danh mục. Vui lòng thử lại.",
    values,
  };
  for (let attempt = 0; attempt < 5; attempt++) {
    let thumbnail: string | null | undefined = removing ? null : undefined;
    if (file instanceof File) {
      try {
        thumbnail = await images.upload(slug, file);
      } catch {
        return {
          message: "Không thể tải ảnh lên. Vui lòng chọn lại ảnh hoặc thử lại.",
          values,
        };
      }
    }
    let savedSlug: string | undefined;
    let duplicate = false;
    try {
      if (categorySlug) {
        savedSlug = (
          await updateAdminProductCategory(
            slug,
            { ...input, thumbnail },
            thumbnail === undefined ? undefined : previous,
          )
        )?.slug;
      } else {
        const result = await createAdminProductCategory({
          ...input,
          slug,
          thumbnail,
        });
        if (result?.ok) savedSlug = slug;
        duplicate = !!result && !result.ok && result.reason === "slug-taken";
      }
    } catch {
      // Confirm the database state before cleaning up after a lost response.
    }
    if (!savedSlug && !duplicate && thumbnail) {
      try {
        savedSlug = (await findCategoryByThumbnail(thumbnail))?.slug;
      } catch {
        return failed;
      }
    }
    if (savedSlug) {
      if (categorySlug && thumbnail !== undefined && previous) {
        await images.remove(previous);
      }
      refreshCategoryPages();
      redirect(`/admin/danh-muc/${savedSlug}`);
    }
    if (thumbnail) await images.remove(thumbnail);
    if (!duplicate) {
      return categorySlug
        ? {
            message:
              "Chưa lưu được. Hãy tải lại trang để kiểm tra danh mục và ảnh hiện tại.",
            values,
          }
        : failed;
    }
    const suffix = randomUUID().slice(0, 6);
    slug = `${baseSlug.slice(0, 112).replace(/-+$/g, "")}-${suffix}`;
  }
  return failed;
}
