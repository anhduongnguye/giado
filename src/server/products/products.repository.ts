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

const commonColumns =
  "slug,name,category,summary,description,price,image,image_alt,features,brand,priority,warranty,is_featured,content,specifications,options:product_options(name,values,priority),gallery:product_images(image,alt,variant_id,priority)";
const variantFields =
  "id,sku,options,price,compare_at_price,stock,image,weight,is_active";
const productColumns =
  `${commonColumns},variants:product_variants(${variantFields})` as const;
const adminProductColumns =
  `id,updated_at,is_active,created_at,${commonColumns},variants:product_variants(${variantFields},cost_price)` as const;
type QueryRow = {
  image_alt: string;
  price: number | null;
  options: { priority: number }[];
  gallery: { priority: number }[];
  variants: { sku: string }[];
};
function mapProduct<T extends QueryRow>(row: T) {
  const { image_alt, price, ...product } = row;
  const byPriority = (a: { priority: number }, b: { priority: number }) =>
    a.priority - b.priority;
  return {
    ...product,
    price: price ?? 0,
    imageAlt: image_alt,
    options: row.options.sort(byPriority),
    gallery: row.gallery.sort(byPriority),
    variants: row.variants.sort((a, b) => a.sku.localeCompare(b.sku)),
  };
}
function toProduct(row: QueryRow): Product {
  return mapProduct(row) as unknown as Product;
}
function toAdminProduct(
  row: QueryRow & { id: string; created_at: string; is_active: boolean },
): AdminProduct {
  return {
    ...mapProduct(row),
    createdAt: row.created_at,
    isActive: row.is_active,
  } as unknown as AdminProduct;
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
    .order("is_featured", { ascending: false })
    .order("priority")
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
    .order("priority")
    .order("created_at", { ascending: false })
    .order("slug");
  if (category) query = query.eq("category", category);
  const { data, count, error } = await query.range(start, end);

  // PostgREST omits the count on a 416. Recover it for the last-page redirect.
  if (start > 0 && error?.code === "PGRST103") {
    let countQuery = getSupabaseClient()
      .from("products")
      .select("slug", { count: "exact", head: true })
      .eq("is_active", true);
    if (category) countQuery = countQuery.eq("category", category);
    const result = await countQuery;
    if (!result.error && result.count !== null && result.count <= start) {
      return { products: [], total: result.count };
    }
  }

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
    .order("priority")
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
