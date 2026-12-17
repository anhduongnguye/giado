import { IconShoppingCart } from "@tabler/icons-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Notice, Workspace } from "@/components/admin/workspace";
import { orderScopes } from "@/server/admin/order-period";
import { getAdminOrders } from "@/server/admin/orders.service";
import { OrderTable } from "./order-table";

export const metadata = { title: "Đơn hàng | Quản trị" };
export default async function AdminOrdersPage({
  searchParams,
}: PageProps<"/admin/don-hang">) {
  const { loi, loc } = await searchParams;
  const scope =
    loc === "today" || loc === "pending" || loc === "shipping"
      ? loc
      : undefined;
  const orders = await getAdminOrders(scope);
  if (!orders) redirect("/admin/dang-nhap");
  const rows = orders.map(
    ({ id, code, createdAt, fullName, phone, status, total, items }) => ({
      id,
      code,
      createdAt,
      fullName,
      phone,
      status,
      total,
      quantity: items.reduce((n, item) => n + item.quantity, 0),
    }),
  );
  return (
    <Workspace
      title="Đơn hàng"
      actions={
        orders.length === 100 && <span className="muted">100 đơn mới nhất</span>
      }
    >
      <div className="stack">
        {scope && (
          <div className="split">
            <h2 className="section-heading">{orderScopes[scope]}</h2>
            <Link className="btn" href="/admin/don-hang">
              Tất cả đơn hàng
            </Link>
          </div>
        )}
        {loi && (
          <Notice error="Chưa thể xử lý yêu cầu. Hãy tải lại trang rồi thử lại." />
        )}
        {rows.length ? (
          <OrderTable
            key={scope ?? "all"}
            orders={rows}
            fixedStatus={scope === "pending" || scope === "shipping"}
          />
        ) : (
          <div className="card empty">
            <IconShoppingCart size={36} />
            <h2 className="empty-title">
              {scope ? "Không có đơn phù hợp" : "Chưa có đơn hàng"}
            </h2>
          </div>
        )}
      </div>
    </Workspace>
  );
}
