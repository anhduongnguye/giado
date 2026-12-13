import "server-only";

import type {
  CreateProductCategoryResult,
  NewProductCategoryInput,
  ProductCategory,
  ProductCategoryUpdateInput,
} from "@/features/products/product.types";
import {
  getPrivilegedSupabaseClient,
  getSupabaseClient,
} from "@/server/db/client";

const categoryColumns =
  "slug, name, description, label, sort_order, is_active, created_at";

function toProductCategory(row: {
  slug: string;
  name: string;
  description: string;
  label: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}): ProductCategory {
  return {
    slug: row.slug,
    name: row.name,
    description: row.description,
    label: row.label,
    sortOrder: row.sort_order,
    isActive: row.is_active,
    createdAt: row.created_at,
  };
}

export async function listActiveProductCategories() {
  const { data, error } = await getSupabaseClient()
    .from("product_categories")
    .select(categoryColumns)
    .eq("is_active", true)
    .order("sort_order")
    .order("name");

  if (error) {
    throw new Error("Không thể tải danh mục sản phẩm.", { cause: error });
  }
  return data.map(toProductCategory);
}

export async function findProductCategoryBySlug(slug: string) {
  const { data, error } = await getSupabaseClient()
    .from("product_categories")
    .select(categoryColumns)
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error("Không thể tải danh mục sản phẩm.", { cause: error });
  }
  return data ? toProductCategory(data) : null;
}

export async function listProductCategoriesForAdmin() {
  const { data, error } = await getPrivilegedSupabaseClient()
    .from("product_categories")
    .select(categoryColumns)
    .order("sort_order")
    .order("name");

  if (error) {
    throw new Error("Không thể tải danh sách danh mục.", { cause: error });
  }
  return data.map(toProductCategory);
}

export async function findProductCategoryForAdminBySlug(slug: string) {
  const { data, error } = await getPrivilegedSupabaseClient()
    .from("product_categories")
    .select(categoryColumns)
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error("Không thể tải danh mục sản phẩm.", { cause: error });
  }
  return data ? toProductCategory(data) : null;
}

export async function insertProductCategory(
  input: NewProductCategoryInput,
): Promise<CreateProductCategoryResult> {
  const { error } = await getPrivilegedSupabaseClient()
    .from("product_categories")
    .insert({
      slug: input.slug,
      name: input.name,
      description: input.description,
      label: input.label,
      sort_order: input.sortOrder,
      is_active: input.isActive,
    });

  if (error) {
    if (error.code === "23505") {
      return { ok: false, reason: "slug-taken" };
    }
    console.error("Admin product category insert failed", error.code);
    return { ok: false, reason: "failed" };
  }
  return { ok: true };
}

export async function updateProductCategory(
  slug: string,
  patch: ProductCategoryUpdateInput,
) {
  const dbPatch: {
    name?: string;
    description?: string;
    label?: string;
    sort_order?: number;
    is_active?: boolean;
  } = {};
  if (patch.name !== undefined) dbPatch.name = patch.name;
  if (patch.description !== undefined) dbPatch.description = patch.description;
  if (patch.label !== undefined) dbPatch.label = patch.label;
  if (patch.sortOrder !== undefined) dbPatch.sort_order = patch.sortOrder;
  if (patch.isActive !== undefined) dbPatch.is_active = patch.isActive;

  const { data, error } = await getPrivilegedSupabaseClient()
    .from("product_categories")
    .update(dbPatch)
    .eq("slug", slug)
    .select(categoryColumns)
    .maybeSingle();

  if (error) {
    throw new Error("Không thể cập nhật danh mục sản phẩm.", {
      cause: error,
    });
  }
  return data ? toProductCategory(data) : null;
}
