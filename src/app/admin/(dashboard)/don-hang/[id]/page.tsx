import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateOrderStatusAction } from "@/features/admin-orders/order-status.action";
import {
  allowedNextOrderStatuses,
  orderStatusLabels,
} from "@/features/orders/order.types";
import { formatPrice } from "@/features/products/format-price";
import { getAdminOrderById } from "@/server/admin/orders.service";

export const metadata: Metadata = { title: "Chi tiết đơn hàng | Quản trị" };

export default async function AdminOrderDetailsPage({
  params,
  searchParams,
}: PageProps<"/admin/don-hang/[id]">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const order = await getAdminOrderById(id);
  if (order === undefined) redirect("/admin/dang-nhap");
  if (!order) notFound();
  const notice = Array.isArray(query.thongBao)
    ? query.thongBao[0]
    : query.thongBao;
  const error = Array.isArray(query.loi) ? query.loi[0] : query.loi;
  const nextStatuses = allowedNextOrderStatuses[order.status];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <Link
        className={buttonVariants({ variant: "link", size: "sm" })}
        href="/admin/don-hang"
      >
        ← Danh sách đơn hàng
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">Mã đơn hàng</p>
          <h1 className="text-2xl font-semibold">{order.code}</h1>
          <p className="text-sm text-muted-foreground">
            {new Date(order.createdAt).toLocaleString("vi-VN", {
              timeZone: "Asia/Ho_Chi_Minh",
            })}
          </p>
        </div>
        <Badge variant="outline" className="h-fit px-3 py-1">
          {orderStatusLabels[order.status]}
        </Badge>
      </header>

      {notice === "da-cap-nhat" && (
        <p
          className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
          role="status"
        >
          Đã cập nhật trạng thái đơn hàng.
        </p>
      )}
      {error && (
        <p
          className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
          role="alert"
        >
          Chưa thể cập nhật trạng thái. Tải lại đơn hàng rồi thử lại.
        </p>
      )}

      <Card className="gap-5 p-6">
        <CardHeader className="p-0">
          <CardTitle>Sản phẩm trong đơn</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-0">
          <ul className="divide-y">
            {order.items.map((item) => (
              <li
                className="flex flex-wrap items-start justify-between gap-3 py-4 first:pt-0 last:pb-0"
                key={item.id}
              >
                <div className="space-y-1">
                  <p className="font-medium">{item.productName}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatPrice(item.unitPrice)} × {item.quantity}
                  </p>
                </div>
                <p className="font-semibold">{formatPrice(item.lineTotal)}</p>
              </li>
            ))}
          </ul>
          <p className="flex justify-between border-t pt-4 text-lg font-semibold">
            <span>Tổng tiền hàng</span>
            <span>{formatPrice(order.total)}</span>
          </p>
        </CardContent>
      </Card>

      <Card className="grid gap-6 p-6 sm:grid-cols-2">
        <CardContent className="space-y-3 p-0">
          <h2 className="text-lg font-semibold">Thông tin nhận hàng</h2>
          <div>
            <p className="text-sm text-muted-foreground">Họ và tên</p>
            <p className="font-medium">{order.fullName}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Số điện thoại</p>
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
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Địa chỉ</p>
            <p className="whitespace-pre-wrap font-medium">{order.address}</p>
          </div>
        </CardContent>
        <CardContent className="space-y-3 p-0">
          <h2 className="text-lg font-semibold">Ghi chú</h2>
          <p className="whitespace-pre-wrap text-sm text-muted-foreground">
            {order.note || "Khách không để lại ghi chú."}
          </p>
        </CardContent>
      </Card>

      {nextStatuses.length > 0 && (
        <Card className="gap-4 p-6">
          <CardHeader className="p-0">
            <CardTitle>Cập nhật trạng thái</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <form
              action={updateOrderStatusAction}
              className="mt-4 flex flex-wrap items-end gap-3"
            >
              <input name="orderId" type="hidden" value={order.id} />
              <Label
                className="min-w-56 flex-1 flex-col items-start"
                htmlFor="order-status"
              >
                Trạng thái mới
                <Select defaultValue={nextStatuses[0]} name="status" required>
                  <SelectTrigger className="w-full" id="order-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {nextStatuses.map((status) => (
                      <SelectItem key={status} value={status}>
                        {orderStatusLabels[status]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Label>
              <Button size="lg" type="submit">
                Lưu trạng thái
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
