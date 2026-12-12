import "server-only";

import { hasDemoAdminSession } from "@/server/admin/demo-admin.auth";
import { demoProducts } from "@/server/products/demo-products";

export async function getAdminDemoProducts() {
  if (!(await hasDemoAdminSession())) return null;

  return demoProducts;
}
