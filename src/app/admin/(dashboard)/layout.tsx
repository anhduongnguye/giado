import { type ReactNode, Suspense } from "react";
import { AdminSidebar } from "@/features/admin-shell/components/admin-sidebar";
import { hasAdminSession } from "@/server/admin/admin.auth";

async function RequireAdminSession({ children }: { children: ReactNode }) {
  if (!(await hasAdminSession())) return null;
  return <>{children}</>;
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-neutral-50 min-[992px]:flex-row">
      <Suspense fallback={null}>
        <RequireAdminSession>
          <AdminSidebar />
        </RequireAdminSession>
      </Suspense>
      <main className="min-w-0 flex-1 px-6 py-10">{children}</main>
    </div>
  );
}
