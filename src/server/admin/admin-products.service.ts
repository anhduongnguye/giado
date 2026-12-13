import "server-only";

import { hasAdminSession } from "@/server/admin/admin.auth";
import type {
  NewProductInput,
  ProductUpdateInput,
} from "@/features/products/product.types";
import {
  findProductForAdminById,
  insertProduct,
  listProductsForAdmin,
  updateProduct,
} from "@/server/products/products.repository";

export async function getAdminProducts() {
  if (!(await hasAdminSession())) return null;

  return listProductsForAdmin();
}

export async function getAdminProductById(id: string) {
  if (!(await hasAdminSession())) return undefined;

  return findProductForAdminById(id);
}

export async function createAdminProduct(input: NewProductInput) {
  if (!(await hasAdminSession())) return undefined;

  return insertProduct(input);
}

export async function updateAdminProduct(
  id: string,
  patch: ProductUpdateInput,
) {
  if (!(await hasAdminSession())) return undefined;

  return updateProduct(id, patch);
}

export async function setAdminProductActive(id: string, isActive: boolean) {
  if (!(await hasAdminSession())) return undefined;

  return updateProduct(id, { isActive });
}
