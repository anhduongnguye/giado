import type { CSSProperties, ReactNode } from "react";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AdminSidebar } from "@/features/admin-shell/components/admin-sidebar";
import { hasAdminSession } from "@/server/admin/admin.auth";

async function RequireAdminSession({ children }: { children: ReactNode }) {
  if (!(await hasAdminSession())) return null;
  return <>{children}</>;
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <TooltipProvider>
      <SidebarProvider
        className="admin-design-system min-h-svh bg-background font-sans text-foreground"
        style={
          {
            "--sidebar-width": "calc(var(--spacing) * 72)",
            "--header-height": "calc(var(--spacing) * 12)",
          } as CSSProperties
        }
      >
        <Suspense fallback={null}>
          <RequireAdminSession>
            <AdminSidebar />
          </RequireAdminSession>
        </Suspense>
        <SidebarInset className="min-w-0">
          <SiteHeader />
          <main className="flex min-w-0 flex-1 flex-col gap-6 p-4 md:gap-8 md:p-6 lg:p-8">
            {children}
          </main>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
