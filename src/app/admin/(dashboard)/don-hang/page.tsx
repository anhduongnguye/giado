import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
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
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">Đơn hàng</h1>
        <p className="text-sm text-neutral-600">
          Xem thông tin khách đặt và theo dõi trạng thái xử lý đơn.
        </p>
      </header>

      {error && (
        <p
          className="rounded-lg bg-red-50 p-4 text-sm text-red-800"
          role="alert"
        >
          Chưa thể xử lý yêu cầu. Tải lại trang rồi thử lại.
        </p>
      )}

      {orders.length === 0 ? (
        <section className="rounded-xl border border-dashed border-neutral-300 bg-white p-10 text-center">
          <h2 className="font-semibold">Chưa có đơn hàng</h2>
          <p className="mt-2 text-sm text-neutral-600">
            Đơn khách đặt sẽ xuất hiện ở đây.
          </p>
        </section>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-neutral-50">
              <tr>
                <th className="px-4 py-3 font-semibold" scope="col">
                  Đơn hàng
                </th>
                <th className="px-4 py-3 font-semibold" scope="col">
                  Khách hàng
                </th>
                <th className="px-4 py-3 font-semibold" scope="col">
                  Tổng tiền
                </th>
                <th className="px-4 py-3 font-semibold" scope="col">
                  Trạng thái
                </th>
                <th className="px-4 py-3 text-right font-semibold" scope="col">
                  Chi tiết
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="px-4 py-4">
                    <p className="font-semibold">{order.code}</p>
                    <p className="mt-1 text-xs text-neutral-500">
                      {new Date(order.createdAt).toLocaleString("vi-VN", {
                        timeZone: "Asia/Ho_Chi_Minh",
                      })}
                    </p>
                    <p className="mt-1 text-xs text-neutral-500">
                      {order.items.length} sản phẩm
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-medium">{order.fullName}</p>
                    <a
                      className="mt-1 inline-flex text-blue-700 hover:underline"
                      href={`tel:${order.phone}`}
                    >
                      {order.phone}
                    </a>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 font-semibold">
                    {formatPrice(order.total)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4">
                    {orderStatusLabels[order.status]}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <Link
                      className="font-medium text-blue-700 hover:underline"
                      href={`/admin/don-hang/${order.id}`}
                    >
                      Mở đơn
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {orders.length === 100 && (
            <p className="border-t border-neutral-200 px-4 py-3 text-xs text-neutral-500">
              Đang hiển thị 100 đơn mới nhất.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
