import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AdminPageHeader } from "@/features/admin-shell/components/admin-page-header";
import { orderStatusLabels } from "@/features/orders/order.types";
import { formatPrice } from "@/features/products/format-price";
import { getAdminOrders } from "@/server/admin/orders.service";

export const metadata: Metadata = { title: "Đơn hàng | Quản trị" };

export default async function AdminOrdersPage({
  searchParams,
}: PageProps<"/admin/don-hang">) {
  const [{ loi }, orders] = await Promise.all([searchParams, getAdminOrders()]);
  if (!orders) redirect("/admin/dang-nhap");
  const error = Array.isArray(loi) ? loi[0] : loi;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <AdminPageHeader
        title="Đơn hàng"
        description="Xem thông tin khách đặt và theo dõi trạng thái xử lý đơn."
      />

      {error && (
        <p
          className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
          role="alert"
        >
          Chưa thể xử lý yêu cầu. Tải lại trang rồi thử lại.
        </p>
      )}

      {orders.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <h2 className="font-medium">Chưa có đơn hàng</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Đơn khách đặt sẽ xuất hiện ở đây.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="gap-0 py-0">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table className="min-w-[760px]">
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
                  {orders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>
                        <p className="font-medium">{order.code}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(order.createdAt).toLocaleString("vi-VN", {
                            timeZone: "Asia/Ho_Chi_Minh",
                          })}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {order.items.length} sản phẩm
                        </p>
                      </TableCell>
                      <TableCell>
                        <p className="font-medium">{order.fullName}</p>
                        <a
                          className={buttonVariants({
                            variant: "link",
                            size: "sm",
                            className: "h-auto p-0",
                          })}
                          href={`tel:${order.phone}`}
                        >
                          {order.phone}
                        </a>
                      </TableCell>
                      <TableCell className="whitespace-nowrap font-medium">
                        {formatPrice(order.total)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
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
            </div>
            {orders.length === 100 && (
              <p className="border-t px-4 py-3 text-xs text-muted-foreground">
                Đang hiển thị 100 đơn mới nhất.
              </p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
