"use client";
import { IconChevronRight } from "@tabler/icons-react";
import Link from "next/link";
import {
  ListCard,
  searchKey,
  useListControls,
} from "@/components/admin/list-controls";
import { adminDate } from "@/components/admin/workspace";
import {
  type AdminOrder,
  orderStatusLabels,
} from "@/features/orders/order.types";
import { formatPrice } from "@/features/products/format-price";
import { OrderBadge, orderTime } from "./order-display";

type Row = Pick<
  AdminOrder,
  "id" | "code" | "createdAt" | "fullName" | "phone" | "status" | "total"
> & { quantity: number };
export function OrderTable({
  orders,
  fixedStatus = false,
}: {
  orders: Row[];
  fixedStatus?: boolean;
}) {
  const controls = useListControls();
  const term = searchKey(controls.query);
  const matches = orders.filter(
    (o) =>
      searchKey([o.code, o.fullName, o.phone].join(" ")).includes(term) ||
      (/^[+\d .()-]+$/.test(term) &&
        o.phone.replace(/\D/g, "").includes(term.replace(/\D/g, ""))),
  );
  const filters = Object.entries({ all: "Tất cả", ...orderStatusLabels }).map(
    ([key, label]) => ({
      key,
      label,
      count:
        key === "all"
          ? matches.length
          : matches.filter((o) => o.status === key).length,
    }),
  );
  const rows = matches.filter(
    (o) => controls.filter === "all" || o.status === controls.filter,
  );
  return (
    <ListCard
      label="đơn hàng"
      controls={controls}
      placeholder="Mã đơn, tên, số điện thoại"
      filters={fixedStatus ? [] : filters}
      rows={rows}
    >
      {(items, start) => (
        <table className="table table-vcenter table-hover orders-table">
          <thead>
            <tr>
              {[
                "STT",
                "Mã đơn",
                "Ngày đặt",
                "Khách hàng",
                "Điện thoại",
                "Số lượng",
                "Tổng tiền",
                "Trạng thái",
                "",
              ].map((h) => (
                <th scope="col" key={h}>
                  {h || <span className="sr-only">Chi tiết</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((order, i) => {
              const href = `/admin/don-hang/${order.id}`;
              return (
                <tr key={order.id}>
                  <td className="serial muted">{start + i + 1}</td>
                  <td className="record">
                    <Link href={href}>{order.code}</Link>
                  </td>
                  <td className="placed muted">
                    {adminDate(order.createdAt)}{" "}
                    <span>{orderTime(order.createdAt)}</span>
                  </td>
                  <td className="buyer">{order.fullName}</td>
                  <td className="phone">
                    <a href={`tel:${order.phone}`}>{order.phone}</a>
                  </td>
                  <td className="quantity">
                    {order.quantity}
                    <span> sản phẩm</span>
                  </td>
                  <td className="money">{formatPrice(order.total)}</td>
                  <td className="state">
                    <OrderBadge status={order.status} />
                  </td>
                  <td className="open">
                    <Link
                      href={href}
                      className="btn btn-icon"
                      aria-label={`Mở đơn ${order.code}`}
                    >
                      <IconChevronRight size={17} />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </ListCard>
  );
}
