import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SectionCards } from "@/components/section-cards";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AdminPageHeader } from "@/features/admin-shell/components/admin-page-header";
import {
  type OrderStatus,
  orderStatusLabels,
} from "@/features/orders/order.types";
import { formatPrice } from "@/features/products/format-price";
import { getAdminDashboardOverview } from "@/server/admin/dashboard.service";

export const metadata: Metadata = { title: "Tổng quan | Quản trị" };

const statusClasses: Record<OrderStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  confirmed: "border-blue-200 bg-blue-50 text-blue-800",
  shipping: "border-violet-200 bg-violet-50 text-violet-800",
  completed: "border-emerald-200 bg-emerald-50 text-emerald-800",
  cancelled: "border-border bg-muted text-muted-foreground",
};

async function AdminDashboardContent() {
  const overview = await getAdminDashboardOverview();
  if (!overview) redirect("/admin/dang-nhap");

  const metrics = [
    {
      label: "Tổng đơn hàng",
      value: overview.orderCount,
      detail: "Tất cả đơn đã tiếp nhận",
      href: "/admin/don-hang",
    },
    {
      label: "Đơn chờ xử lý",
      value: overview.pendingOrderCount,
      detail: "Cần xác nhận với khách",
      href: "/admin/don-hang",
    },
    {
      label: "Sản phẩm đang bán",
      value: overview.activeProductCount,
      detail: `${overview.productCount} sản phẩm trong hệ thống`,
      href: "/admin/san-pham",
    },
    {
      label: "Danh mục đang hiển thị",
      value: overview.activeCategoryCount,
      detail: `${overview.categoryCount} danh mục trong hệ thống`,
      href: "/admin/danh-muc",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <AdminPageHeader
        title="Tổng quan cửa hàng"
        description="Theo dõi đơn hàng, sản phẩm và danh mục tại một nơi."
        actions={
          <>
            <Button
              render={<Link href="/admin/danh-muc/them" />}
              size="lg"
              variant="outline"
            >
              Thêm danh mục
            </Button>
            <Button render={<Link href="/admin/san-pham/them" />} size="lg">
              Thêm sản phẩm
            </Button>
          </>
        }
      />

      <SectionCards metrics={metrics} />

      <Card>
        <CardHeader className="border-b">
          <CardTitle>Đơn hàng mới</CardTitle>
          <CardDescription>5 đơn gần đây nhất của cửa hàng.</CardDescription>
          <CardAction className="row-span-2 row-start-1">
            <Link
              className={buttonVariants({ variant: "ghost", size: "sm" })}
              href="/admin/don-hang"
            >
              Xem tất cả đơn hàng
            </Link>
          </CardAction>
        </CardHeader>
        {overview.recentOrders.length === 0 ? (
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            Chưa có đơn hàng. Khi khách đặt hàng, thông tin sẽ xuất hiện ở đây.
          </CardContent>
        ) : (
          <CardContent className="p-0">
            <Table className="min-w-[700px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Đơn hàng</TableHead>
                  <TableHead>Khách hàng</TableHead>
                  <TableHead>Tổng tiền</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead className="text-right">Chi tiết</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {overview.recentOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>
                      <p className="font-medium">{order.code}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(order.createdAt).toLocaleString("vi-VN", {
                          timeZone: "Asia/Ho_Chi_Minh",
                        })}
                      </p>
                    </TableCell>
                    <TableCell>{order.fullName}</TableCell>
                    <TableCell className="whitespace-nowrap font-medium">
                      {formatPrice(order.total)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={statusClasses[order.status]}
                        variant="outline"
                      >
                        {orderStatusLabels[order.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Link
                        className={buttonVariants({
                          variant: "link",
                          size: "sm",
                        })}
                        href={`/admin/don-hang/${order.id}`}
                      >
                        Mở đơn
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        )}
      </Card>
    </div>
  );
}

function DashboardLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6" role="status">
      <span className="sr-only">Đang tải tổng quan cửa hàng…</span>
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {["orders", "pending", "products", "categories"].map((item) => (
          <Skeleton className="h-28 rounded-xl" key={item} />
        ))}
      </div>
      <Skeleton className="h-72 rounded-xl" />
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <AdminDashboardContent />
    </Suspense>
  );
}
