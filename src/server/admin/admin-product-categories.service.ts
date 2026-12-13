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

export async function getAdminProductCategories() {
  if (!(await hasAdminSession())) return null;
  return listProductCategoriesForAdmin();
}

export async function getAdminProductCategoryBySlug(slug: string) {
  if (!(await hasAdminSession())) return undefined;
  return findProductCategoryForAdminBySlug(slug);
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
) {
  if (!(await hasAdminSession())) return undefined;
  return updateProductCategory(slug, patch);
}

export async function setAdminProductCategoryActive(
  slug: string,
  isActive: boolean,
) {
  if (!(await hasAdminSession())) return undefined;
  return updateProductCategory(slug, { isActive });
}
