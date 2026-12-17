import {
  IconClock,
  IconMapPin,
  IconPhone,
  IconUser,
} from "@tabler/icons-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { adminDate, Notice, Workspace } from "@/components/admin/workspace";
import "@/components/admin/commerce.scss";
import { orderStatusLabels } from "@/features/orders/order.types";
import { formatPrice } from "@/features/products/format-price";
import { getAdminOrderById } from "@/server/admin/orders.service";
import { OrderBadge, orderTime } from "../order-display";
import { OrderActions } from "./order-actions";

export const metadata = { title: "Chi tiết đơn hàng | Quản trị" };
const stages = ["pending", "confirmed", "shipping", "completed"] as const;
export default async function AdminOrderDetailsPage({
  params,
  searchParams,
}: PageProps<"/admin/don-hang/[id]">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const order = await getAdminOrderById(id);
  if (order === undefined) redirect("/admin/dang-nhap");
  if (!order) notFound();
  const quantity = order.items.reduce((n, item) => n + item.quantity, 0);
  return (
    <Workspace
      title={`Đơn ${order.code}`}
      back={{ href: "/admin/don-hang", label: "Đơn hàng" }}
      actions={<OrderBadge status={order.status} />}
    >
      <div className="stack">
        <Notice
          error={
            query.loi
              ? "Chưa thể cập nhật trạng thái. Hãy tải lại đơn rồi thử lại."
              : undefined
          }
          message={
            query["thong-bao"] === "da-cap-nhat"
              ? "Đã cập nhật trạng thái đơn hàng."
              : undefined
          }
        />
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Xử lý đơn hàng</h2>
            <span className="inline-icon muted">
              <IconClock size={16} />
              Đặt lúc {orderTime(order.createdAt)} ·{" "}
              {adminDate(order.createdAt)}
            </span>
          </div>
          <div className="card-body">
            {order.status === "cancelled" ? (
              <p className="muted">
                Đơn hàng đã hủy. Thông tin đặt hàng vẫn được lưu để đối chiếu.
              </p>
            ) : (
              <ol className="steps">
                {stages.map((s) => (
                  <li
                    key={s}
                    className={
                      order.status === s ? "step-item active" : "step-item"
                    }
                    aria-current={order.status === s ? "step" : undefined}
                  >
                    {orderStatusLabels[s]}
                  </li>
                ))}
              </ol>
            )}
          </div>
          <OrderActions id={order.id} status={order.status} code={order.code} />
        </section>
        <div className="writing-grid">
          <section className="card">
            <div className="card-header">
              <h2 className="card-title">Sản phẩm trong đơn</h2>
              <span className="muted">{quantity} sản phẩm</span>
            </div>
            <ul>
              {order.items.map((item) => (
                <li className="order-line" key={item.id}>
                  <div>
                    {item.productId ? (
                      <Link href={`/admin/san-pham/${item.productId}`}>
                        {item.productName}
                      </Link>
                    ) : (
                      <strong>{item.productName}</strong>
                    )}
                    <p className="muted">
                      {[...Object.values(item.options ?? {}), item.sku]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <span className="muted">
                    {formatPrice(item.unitPrice)} × {item.quantity}
                  </span>
                  <strong>{formatPrice(item.lineTotal)}</strong>
                </li>
              ))}
            </ul>
            <div className="card-footer order-total">
              <span>Tổng tiền hàng</span>
              <strong>{formatPrice(order.total)}</strong>
            </div>
          </section>
          <section className="card">
            <div className="card-header">
              <h2 className="card-title">Thông tin nhận hàng</h2>
            </div>
            <div className="card-body stack recipient">
              <div className="inline-icon">
                <IconUser size={18} />
                {order.fullName}
              </div>
              <a className="inline-icon" href={`tel:${order.phone}`}>
                <IconPhone size={18} />
                {order.phone}
              </a>
              <div className="inline-icon">
                <IconMapPin size={18} />
                {order.address}
              </div>
            </div>
            <div className="card-body">
              <h3 className="form-label">Ghi chú của khách</h3>
              <p className="muted whitespace-pre-wrap">
                {order.note || "Không có ghi chú."}
              </p>
            </div>
          </section>
        </div>
      </div>
    </Workspace>
  );
}
