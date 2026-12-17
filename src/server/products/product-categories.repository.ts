import "server-only";

import type {
  CreateProductCategoryResult,
  NewProductCategoryInput,
  ProductCategory,
  ProductCategoryUpdateInput,
} from "@/features/products/product.types";
import { slugifyProductCategory } from "@/features/products/product-categories";
import {
  getPrivilegedSupabaseClient,
  getSupabaseClient,
} from "@/server/db/client";

const categoryColumns =
  "slug, name, thumbnail, description, priority, is_active, created_at";

function toProductCategory(row: {
  thumbnail: string | null;
  slug: string;
  name: string;
  description: string;
  priority: number;
  is_active: boolean;
  created_at: string;
}): ProductCategory {
  return {
    slug: row.slug,
    thumbnail: row.thumbnail,
    name: row.name,
    description: row.description,
    priority: row.priority,
    isActive: row.is_active,
    createdAt: row.created_at,
  };
}

export async function listActiveProductCategories() {
  const { data, error } = await getSupabaseClient()
    .from("product_categories")
    .select(categoryColumns)
    .eq("is_active", true)
    .order("priority")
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
    .order("priority")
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
      thumbnail: input.thumbnail,
      name: input.name,
      description: input.description,
      priority: input.priority,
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

export async function findCategoryByThumbnail(url: string) {
  const { data, error } = await getPrivilegedSupabaseClient()
    .from("product_categories")
    .select(categoryColumns)
    .eq("thumbnail", url)
    .maybeSingle();
  if (error) throw error;
  return data ? toProductCategory(data) : null;
}

export async function updateProductCategory(
  slug: string,
  patch: ProductCategoryUpdateInput,
  expectedThumbnail?: string | null,
) {
  const dbPatch: {
    slug?: string;
    thumbnail?: string | null;
    name?: string;
    description?: string;
    priority?: number;
    is_active?: boolean;
  } = {};
  if (patch.thumbnail !== undefined) dbPatch.thumbnail = patch.thumbnail;
  if (patch.name !== undefined) {
    const current = await findProductCategoryForAdminBySlug(slug);
    if (!current) return null;
    dbPatch.name = patch.name.trim();
    if (dbPatch.name !== current.name) {
      dbPatch.slug = slugifyProductCategory(dbPatch.name);
      if (!dbPatch.slug) throw new Error("Tên danh mục không hợp lệ.");
    }
  }
  if (patch.description !== undefined) dbPatch.description = patch.description;
  if (patch.priority !== undefined) dbPatch.priority = patch.priority;
  if (patch.isActive !== undefined) dbPatch.is_active = patch.isActive;

  const base = dbPatch.slug;
  for (let attempt = 0; attempt < 5; attempt++) {
    if (base && (base === "them" || attempt > 0)) {
      dbPatch.slug = `${base.slice(0, 112).replace(/-+$/g, "")}-${crypto.randomUUID().slice(0, 6)}`;
    }
    let query = getPrivilegedSupabaseClient()
      .from("product_categories")
      .update(dbPatch)
      .eq("slug", slug);
    // Only replace the image that the editor actually saw.
    if (expectedThumbnail !== undefined) {
      query =
        expectedThumbnail === null
          ? query.is("thumbnail", null)
          : query.eq("thumbnail", expectedThumbnail);
    }
    const { data, error } = await query.select(categoryColumns).maybeSingle();

    if (base && error?.code === "23505") continue;
    if (error) {
      throw new Error("Không thể cập nhật danh mục sản phẩm.", {
        cause: error,
      });
    }
    return data ? toProductCategory(data) : null;
  }
  throw new Error("Chưa thể tạo đường dẫn cho danh mục.");
}
