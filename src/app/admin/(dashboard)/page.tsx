import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  type OrderStatus,
  orderStatusLabels,
} from "@/features/orders/order.types";
import { formatPrice } from "@/features/products/format-price";
import { getAdminDashboardOverview } from "@/server/admin/dashboard.service";

export const metadata: Metadata = { title: "Tổng quan | Quản trị" };

const statusClasses: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-blue-100 text-blue-800",
  shipping: "bg-violet-100 text-violet-800",
  completed: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-neutral-100 text-neutral-700",
};

export default async function AdminDashboardPage() {
  const overview = await getAdminDashboardOverview();
  if (!overview) redirect("/admin/dang-nhap");

  const metrics = [
    {
      label: "Tổng đơn hàng",
      value: overview.orderCount,
      detail: "Tất cả đơn đã tiếp nhận",
      href: "/admin/don-hang",
      tone: "text-blue-700",
    },
    {
      label: "Đơn chờ xử lý",
      value: overview.pendingOrderCount,
      detail: "Cần xác nhận với khách",
      href: "/admin/don-hang",
      tone: "text-amber-700",
    },
    {
      label: "Sản phẩm đang bán",
      value: overview.activeProductCount,
      detail: `${overview.productCount} sản phẩm trong hệ thống`,
      href: "/admin/san-pham",
      tone: "text-emerald-700",
    },
    {
      label: "Danh mục đang hiển thị",
      value: overview.activeCategoryCount,
      detail: `${overview.categoryCount} danh mục trong hệ thống`,
      href: "/admin/danh-muc",
      tone: "text-violet-700",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-neutral-500">
            BẢNG ĐIỀU KHIỂN
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-neutral-900">
            Tổng quan cửa hàng
          </h1>
          <p className="mt-2 text-sm text-neutral-600">
            Theo dõi đơn hàng, sản phẩm và danh mục tại một nơi.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            className="rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-800 hover:bg-neutral-100"
            href="/admin/danh-muc/them"
          >
            Thêm danh mục
          </Link>
          <Link
            className="rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800"
            href="/admin/san-pham/them"
          >
            Thêm sản phẩm
          </Link>
        </div>
      </header>

      <section
        aria-label="Số liệu cửa hàng"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {metrics.map((metric) => (
          <Link
            className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            href={metric.href}
            key={metric.label}
          >
            <p className="text-sm font-medium text-neutral-600">
              {metric.label}
            </p>
            <p className={`mt-3 text-3xl font-semibold ${metric.tone}`}>
              {metric.value.toLocaleString("vi-VN")}
            </p>
            <p className="mt-2 text-xs text-neutral-500">{metric.detail}</p>
          </Link>
        ))}
      </section>

      <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 px-5 py-4">
          <div>
            <h2 className="font-semibold text-neutral-900">Đơn hàng mới</h2>
            <p className="mt-1 text-sm text-neutral-600">
              5 đơn gần đây nhất của cửa hàng.
            </p>
          </div>
          <Link
            className="text-sm font-semibold text-blue-700 hover:underline"
            href="/admin/don-hang"
          >
            Xem tất cả đơn hàng →
          </Link>
        </header>

        {overview.recentOrders.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-neutral-600">
            Chưa có đơn hàng. Khi khách đặt hàng, thông tin sẽ xuất hiện ở đây.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-neutral-50 text-neutral-600">
                <tr>
                  <th className="px-5 py-3 font-medium" scope="col">
                    Đơn hàng
                  </th>
                  <th className="px-5 py-3 font-medium" scope="col">
                    Khách hàng
                  </th>
                  <th className="px-5 py-3 font-medium" scope="col">
                    Tổng tiền
                  </th>
                  <th className="px-5 py-3 font-medium" scope="col">
                    Trạng thái
                  </th>
                  <th className="px-5 py-3 text-right font-medium" scope="col">
                    Chi tiết
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {overview.recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-neutral-900">
                        {order.code}
                      </p>
                      <p className="mt-1 text-xs text-neutral-500">
                        {new Date(order.createdAt).toLocaleString("vi-VN", {
                          timeZone: "Asia/Ho_Chi_Minh",
                        })}
                      </p>
                    </td>
                    <td className="px-5 py-4 font-medium text-neutral-800">
                      {order.fullName}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-neutral-900">
                      {formatPrice(order.total)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusClasses[order.status]}`}
                      >
                        {orderStatusLabels[order.status]}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        className="font-semibold text-blue-700 hover:underline"
                        href={`/admin/don-hang/${order.id}`}
                      >
                        Mở đơn
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
