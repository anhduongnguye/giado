"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ProductFormState } from "@/features/admin-products/product-form.types";
import { isProductCategorySlug } from "@/features/products/product-categories";
import { hasAdminSession } from "@/server/admin/admin.auth";
import { getAdminProductCategoryBySlug } from "@/server/admin/admin-product-categories.service";
import {
  createAdminProduct,
  updateAdminProduct,
} from "@/server/admin/admin-products.service";

const idPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const localImagePattern =
  /^\/images\/products\/[a-zA-Z0-9_-]+\.(?:png|jpe?g|webp|avif)$/;
const storageImagePattern =
  /^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/product-images\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:png|jpe?g|webp|avif)$/;

function readText(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value : "";
}

function slugify(name: string) {
  return name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120)
    .replace(/-+$/g, "");
}

function refreshProductPages(slug?: string) {
  revalidatePath("/admin/san-pham");
  revalidatePath("/san-pham");
  if (slug) revalidatePath(`/san-pham/${slug}`);
  revalidatePath("/");
}

export async function saveProductAction(
  _previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  if (!(await hasAdminSession())) redirect("/admin/dang-nhap");

  const productId = readText(formData.get("productId"));
  const rawCategory = readText(formData.get("category"));
  const values = {
    name: readText(formData.get("name")),
    category: isProductCategorySlug(rawCategory) ? rawCategory : "",
    summary: readText(formData.get("summary")),
    price: readText(formData.get("price")),
    description: readText(formData.get("description")),
    image: readText(formData.get("image")).trim(),
    imageAlt: readText(formData.get("imageAlt")),
    features: readText(formData.get("features")),
    isActive: formData.get("isActive") === "on",
  };
  const errors: NonNullable<ProductFormState["fieldErrors"]> = {};

  if (!values.name.trim()) errors.name = "Vui lòng nhập tên sản phẩm.";
  else if (values.name.length > 200) errors.name = "Tên tối đa 200 ký tự.";
  if (!isProductCategorySlug(rawCategory)) {
    errors.category = "Vui lòng chọn danh mục sản phẩm.";
  }
  if (
    !/^\d+$/.test(values.price) ||
    Number(values.price) < 1 ||
    Number(values.price) > 2_147_483_647
  ) {
    errors.price = "Nhập giá nguyên dương, tối đa 2.147.483.647đ.";
  }
  if (values.summary.length > 500) {
    errors.summary = "Mô tả ngắn tối đa 500 ký tự.";
  }
  if (!values.description.trim()) {
    errors.description = "Vui lòng nhập mô tả sản phẩm.";
  } else if (values.description.length > 5000) {
    errors.description = "Mô tả tối đa 5.000 ký tự.";
  }
  if (values.image.length > 500) {
    errors.image = "Đường dẫn ảnh tối đa 500 ký tự.";
  } else if (
    values.image &&
    !localImagePattern.test(values.image) &&
    !storageImagePattern.test(values.image)
  ) {
    errors.image =
      "Dùng đường dẫn /images/products/... hoặc URL ảnh trong Supabase Storage.";
  }
  if (values.imageAlt.length > 240) {
    errors.imageAlt = "Mô tả ảnh tối đa 240 ký tự.";
  }
  if (values.image && !values.imageAlt.trim()) {
    errors.imageAlt = "Vui lòng mô tả ảnh để hỗ trợ trình đọc màn hình.";
  }

  const features = values.features
    .split(/\r?\n/)
    .map((feature) => feature.trim())
    .filter(Boolean);
  if (
    values.features.length > 4000 ||
    features.length > 20 ||
    features.some((feature) => feature.length > 200)
  ) {
    errors.features = "Tối đa 20 đặc điểm, mỗi dòng không quá 200 ký tự.";
  }

  const baseSlug = slugify(values.name);
  if (!baseSlug && !errors.name) {
    errors.name = "Tên sản phẩm cần có chữ cái hoặc số.";
  }
  if (Object.keys(errors).length > 0) return { fieldErrors: errors, values };

  const category = await getAdminProductCategoryBySlug(values.category);
  if (category === undefined) redirect("/admin/dang-nhap");
  if (!category || (!productId && !category.isActive)) {
    return {
      fieldErrors: {
        category: "Chọn một danh mục đang hoạt động.",
      },
      values,
    };
  }

  const input = {
    name: values.name.trim(),
    category: values.category,
    summary: values.summary.trim(),
    price: Number(values.price),
    image: values.image || null,
    imageAlt: values.image ? values.imageAlt.trim() : "",
    description: values.description.trim(),
    features,
    isActive: values.isActive,
  };

  if (productId) {
    if (!idPattern.test(productId)) {
      return { message: "Mã sản phẩm không hợp lệ.", values };
    }
    const product = await updateAdminProduct(productId, input);
    if (product === undefined) redirect("/admin/dang-nhap");
    if (!product) return { message: "Không tìm thấy sản phẩm.", values };
    refreshProductPages(product.slug);
    redirect(`/admin/san-pham/${productId}`);
  }

  let slug = baseSlug;
  let createdId: string | null = null;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const result = await createAdminProduct({ ...input, slug });
    if (!result) redirect("/admin/dang-nhap");
    if (result.ok) {
      createdId = result.id;
      break;
    }
    if (result.reason === "slug-taken") {
      const suffix = randomUUID().slice(0, 6);
      slug = `${baseSlug.slice(0, 112).replace(/-+$/g, "")}-${suffix}`;
      continue;
    }
    return { message: "Chưa thể lưu sản phẩm. Vui lòng thử lại.", values };
  }

  if (!createdId) {
    return {
      message: "Chưa thể tạo đường dẫn cho sản phẩm. Vui lòng thử lại.",
      values,
    };
  }

  refreshProductPages();
  redirect(`/admin/san-pham/${createdId}`);
}
