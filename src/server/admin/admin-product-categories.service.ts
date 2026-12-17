import "server-only";

import type {
  NewProductCategoryInput,
  ProductCategoryUpdateInput,
} from "@/features/products/product.types";
import { hasAdminSession } from "@/server/admin/admin.auth";
import {
  findProductCategoryForAdminBySlug,
  insertProductCategory,
  listProductCategoriesForAdmin,
  updateProductCategory,
} from "@/server/products/product-categories.repository";
import { listProductsForAdmin } from "@/server/products/products.repository";

export type CategoryProductStats = { total: number; active: number };

export async function getAdminProductCategories() {
  if (!(await hasAdminSession())) return null;
  return listProductCategoriesForAdmin();
}

export async function getAdminProductCategoryBySlug(slug: string) {
  if (!(await hasAdminSession())) return undefined;
  return findProductCategoryForAdminBySlug(slug);
}

export async function getAdminCategoryProductStats(): Promise<Map<
  string,
  CategoryProductStats
> | null> {
  if (!(await hasAdminSession())) return null;
  const products = await listProductsForAdmin();
  const stats = new Map<string, CategoryProductStats>();
  for (const product of products) {
    const current = stats.get(product.category) ?? { total: 0, active: 0 };
    current.total += 1;
    if (product.isActive) current.active += 1;
    stats.set(product.category, current);
  }
  return stats;
}

export async function createAdminProductCategory(
  input: NewProductCategoryInput,
) {
  if (!(await hasAdminSession())) return undefined;
  return insertProductCategory(input);
}

export async function updateAdminProductCategory(
  slug: string,
  patch: ProductCategoryUpdateInput,
  expectedThumbnail?: string | null,
) {
  if (!(await hasAdminSession())) return undefined;
  return updateProductCategory(slug, patch, expectedThumbnail);
}

export async function setAdminProductCategoryActive(
  slug: string,
  isActive: boolean,
) {
  if (!(await hasAdminSession())) return undefined;
  return updateProductCategory(slug, { isActive });
}
