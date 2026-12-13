import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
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
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        className="inline-flex text-sm font-medium text-blue-700 hover:underline"
        href="/admin/don-hang"
      >
        ← Danh sách đơn hàng
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm text-neutral-500">Mã đơn hàng</p>
          <h1 className="text-2xl font-semibold">{order.code}</h1>
          <p className="text-sm text-neutral-600">
            {new Date(order.createdAt).toLocaleString("vi-VN", {
              timeZone: "Asia/Ho_Chi_Minh",
            })}
          </p>
        </div>
        <span className="rounded-full bg-neutral-100 px-4 py-2 text-sm font-semibold text-neutral-800">
          {orderStatusLabels[order.status]}
        </span>
      </header>

      {notice === "da-cap-nhat" && (
        <p
          className="rounded-lg bg-green-50 p-4 text-sm text-green-800"
          role="status"
        >
          Đã cập nhật trạng thái đơn hàng.
        </p>
      )}
      {error && (
        <p
          className="rounded-lg bg-red-50 p-4 text-sm text-red-800"
          role="alert"
        >
          Chưa thể cập nhật trạng thái. Tải lại đơn hàng rồi thử lại.
        </p>
      )}

      <section className="space-y-4 rounded-xl border border-neutral-200 bg-white p-6">
        <h2 className="text-lg font-semibold">Sản phẩm trong đơn</h2>
        <ul className="divide-y divide-neutral-200">
          {order.items.map((item) => (
            <li
              className="flex flex-wrap items-start justify-between gap-3 py-4 first:pt-0 last:pb-0"
              key={item.id}
            >
              <div className="space-y-1">
                <p className="font-medium">{item.productName}</p>
                <p className="text-sm text-neutral-600">
                  {formatPrice(item.unitPrice)} × {item.quantity}
                </p>
              </div>
              <p className="font-semibold">{formatPrice(item.lineTotal)}</p>
            </li>
          ))}
        </ul>
        <p className="flex justify-between border-t border-neutral-200 pt-4 text-lg font-semibold">
          <span>Tổng tiền hàng</span>
          <span>{formatPrice(order.total)}</span>
        </p>
      </section>

      <section className="grid gap-6 rounded-xl border border-neutral-200 bg-white p-6 sm:grid-cols-2">
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Thông tin nhận hàng</h2>
          <div>
            <p className="text-sm text-neutral-500">Họ và tên</p>
            <p className="font-medium">{order.fullName}</p>
          </div>
          <div>
            <p className="text-sm text-neutral-500">Số điện thoại</p>
            <a
              className="font-medium text-blue-700 hover:underline"
              href={`tel:${order.phone}`}
            >
              {order.phone}
            </a>
          </div>
          <div>
            <p className="text-sm text-neutral-500">Địa chỉ</p>
            <p className="whitespace-pre-wrap font-medium">{order.address}</p>
          </div>
        </div>
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Ghi chú</h2>
          <p className="whitespace-pre-wrap text-sm text-neutral-700">
            {order.note || "Khách không để lại ghi chú."}
          </p>
        </div>
      </section>

      {nextStatuses.length > 0 && (
        <section className="rounded-xl border border-neutral-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Cập nhật trạng thái</h2>
          <form
            action={updateOrderStatusAction}
            className="mt-4 flex flex-wrap items-end gap-3"
          >
            <input name="orderId" type="hidden" value={order.id} />
            <label className="min-w-56 flex-1 text-sm font-medium">
              Trạng thái mới
              <select
                className="mt-2 block w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm focus:border-neutral-900 focus:outline-2 focus:outline-neutral-900"
                defaultValue={nextStatuses[0]}
                name="status"
                required
              >
                {nextStatuses.map((status) => (
                  <option key={status} value={status}>
                    {orderStatusLabels[status]}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800"
              type="submit"
            >
              Lưu trạng thái
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
