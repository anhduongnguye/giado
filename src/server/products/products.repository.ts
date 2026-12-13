import "server-only";

import { cache } from "react";
import type {
  AdminProduct,
  CreateProductResult,
  NewProductInput,
  Product,
  ProductUpdateInput,
} from "@/features/products/product.types";
import type { ProductCategorySlug } from "@/features/products/product-categories";
import {
  getPrivilegedSupabaseClient,
  getSupabaseClient,
} from "@/server/db/client";

const productColumns =
  "slug, name, category, summary, description, price, image, image_alt, features";
const adminProductColumns = `id, ${productColumns}, is_active, created_at`;

function toProduct(
  row: Omit<Product, "imageAlt" | "price"> & { image_alt: string } & {
    price: number | null;
  },
): Product {
  const { image_alt, price, ...product } = row;
  return { ...product, price: price ?? 0, imageAlt: image_alt };
}

function toAdminProduct(
  row: {
    id: string;
    is_active: boolean;
    created_at: string;
  } & Omit<Product, "imageAlt" | "price"> & { image_alt: string } & {
      price: number | null;
    },
): AdminProduct {
  const { image_alt, is_active, created_at, id, price, ...product } = row;
  return {
    ...toProduct({ ...product, image_alt, price }),
    id,
    isActive: is_active,
    createdAt: created_at,
  };
}

export async function listActiveProducts(
  limit?: number,
  sort: "newest" | "oldest" = "newest",
  category?: ProductCategorySlug,
) {
  let query = getSupabaseClient()
    .from("products")
    .select(productColumns)
    .eq("is_active", true)
    .order("created_at", { ascending: sort === "oldest" })
    .order("slug");
  if (category) query = query.eq("category", category);
  const { data, error } = await (limit === undefined
    ? query
    : query.limit(limit));

  if (error)
    throw new Error("Không thể tải danh sách sản phẩm.", { cause: error });
  return data.map(toProduct);
}

export async function listActiveProductsBySlugs(slugs: readonly string[]) {
  if (slugs.length === 0) return [];

  const { data, error } = await getSupabaseClient()
    .from("products")
    .select(productColumns)
    .eq("is_active", true)
    .in("slug", [...slugs])
    .order("name");

  if (error)
    throw new Error("Không thể tải sản phẩm trong giỏ hàng.", { cause: error });
  return data.map(toProduct);
}

export async function listActiveProductsPage(
  page: number,
  pageSize: number,
  category?: ProductCategorySlug,
) {
  const safePage = Math.max(1, Math.floor(page));
  const safePageSize = Math.max(1, Math.floor(pageSize));
  const start = (safePage - 1) * safePageSize;
  const end = start + safePageSize - 1;
  let query = getSupabaseClient()
    .from("products")
    .select(productColumns, { count: "exact" })
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .order("slug");
  if (category) query = query.eq("category", category);
  const { data, count, error } = await query.range(start, end);

  if (error)
    throw new Error("Không thể tải danh sách sản phẩm.", { cause: error });
  return { products: data.map(toProduct), total: count ?? 0 };
}

export async function countActiveProductsByCategory() {
  const { data, error } = await getSupabaseClient()
    .from("products")
    .select("category")
    .eq("is_active", true);

  if (error)
    throw new Error("Không thể đếm sản phẩm theo danh mục.", { cause: error });

  return data.reduce<Partial<Record<ProductCategorySlug, number>>>(
    (counts, product) => {
      counts[product.category] = (counts[product.category] ?? 0) + 1;
      return counts;
    },
    {},
  );
}

export const findActiveProduct = cache(async (slug: string) => {
  const { data, error } = await getSupabaseClient()
    .from("products")
    .select(productColumns)
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) throw new Error("Không thể tải sản phẩm.", { cause: error });
  return data ? toProduct(data) : null;
});

export async function listProductsForAdmin() {
  const { data, error } = await getPrivilegedSupabaseClient()
    .from("products")
    .select(adminProductColumns)
    .order("created_at", { ascending: false })
    .order("slug");

  if (error)
    throw new Error("Không thể tải danh sách sản phẩm.", { cause: error });
  return data.map(toAdminProduct);
}

export async function findProductForAdminById(id: string) {
  const { data, error } = await getPrivilegedSupabaseClient()
    .from("products")
    .select(adminProductColumns)
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error("Không thể tải sản phẩm.", { cause: error });
  return data ? toAdminProduct(data) : null;
}

export async function insertProduct(
  input: NewProductInput,
): Promise<CreateProductResult> {
  const { data, error } = await getPrivilegedSupabaseClient()
    .from("products")
    .insert({
      slug: input.slug,
      name: input.name,
      category: input.category,
      summary: input.summary,
      price: input.price,
      image: input.image,
      image_alt: input.imageAlt,
      description: input.description,
      features: input.features,
      is_active: input.isActive,
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") return { ok: false, reason: "slug-taken" };
    console.error("Admin product insert failed", error.code);
    return { ok: false, reason: "failed" };
  }

  return { ok: true, id: data.id };
}

export async function updateProduct(id: string, patch: ProductUpdateInput) {
  const dbPatch: {
    name?: string;
    category?: ProductCategorySlug;
    summary?: string;
    price?: number;
    image?: string | null;
    image_alt?: string;
    description?: string;
    features?: string[];
    is_active?: boolean;
  } = {};
  if (patch.name !== undefined) dbPatch.name = patch.name;
  if (patch.category !== undefined) dbPatch.category = patch.category;
  if (patch.summary !== undefined) dbPatch.summary = patch.summary;
  if (patch.price !== undefined) dbPatch.price = patch.price;
  if (patch.image !== undefined) dbPatch.image = patch.image;
  if (patch.imageAlt !== undefined) dbPatch.image_alt = patch.imageAlt;
  if (patch.description !== undefined) dbPatch.description = patch.description;
  if (patch.features !== undefined) dbPatch.features = patch.features;
  if (patch.isActive !== undefined) dbPatch.is_active = patch.isActive;

  const { data, error } = await getPrivilegedSupabaseClient()
    .from("products")
    .update(dbPatch)
    .eq("id", id)
    .select(adminProductColumns)
    .maybeSingle();

  if (error) throw new Error("Không thể cập nhật sản phẩm.", { cause: error });
  return data ? toAdminProduct(data) : null;
}
