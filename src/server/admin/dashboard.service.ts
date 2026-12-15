import "server-only";

import { hasAdminSession } from "@/server/admin/admin.auth";
import { readAdminDashboardOverview } from "@/server/admin/dashboard.repository";

export async function getAdminDashboardOverview() {
  if (!(await hasAdminSession())) return null;
  return readAdminDashboardOverview();
}
