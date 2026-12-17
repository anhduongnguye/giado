import {
  IconArrowRight,
  IconCalendar,
  IconChevronDown,
  IconClock,
  IconShoppingCart,
  IconTruck,
} from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { adminDate, Workspace } from "@/components/admin/workspace";
import "@/components/admin/commerce.scss";
import { formatPrice } from "@/features/products/format-price";
import { getAdminDashboardOverview } from "@/server/admin/dashboard.service";
import { orderScopes } from "@/server/admin/order-period";
import { getPrivilegedSupabaseClient } from "@/server/db/client";
import { OrderBadge, orderTime } from "./don-hang/order-display";
import "./overview.scss";

export const metadata: Metadata = { title: "Tổng quan | Quản trị" };

async function Sales() {
  const { data } = await getPrivilegedSupabaseClient().rpc("catalog_sales");
  const sales = data as {
    orders: number;
    revenue: number;
    cost: number;
    margin: number;
    missing: number;
  } | null;
  if (!sales?.orders) return null;
  return (
    <details className="card sales-summary">
      <summary>
        <span>Kết quả kinh doanh</span>
        <span className="muted">
          Từ trước đến nay · {sales.orders} đơn hoàn tất
        </span>
        <IconChevronDown size={18} />
      </summary>
      <div className="card-body stack">
        <dl className="facts">
          <div>
            <dt>Doanh thu</dt>
            <dd>{formatPrice(sales.revenue)}</dd>
          </div>
          <div>
            <dt>Giá vốn đã ghi nhận</dt>
            <dd>{formatPrice(sales.cost)}</dd>
          </div>
          <div>
            <dt>Lãi gộp đã xác định</dt>
            <dd>{formatPrice(sales.margin)}</dd>
          </div>
        </dl>
        {sales.missing > 0 && (
          <p className="muted">
            {sales.missing} dòng hàng thiếu giá nhập được loại khỏi giá vốn và
            lãi gộp.
          </p>
        )}
      </div>
    </details>
  );
}

const metrics = [
  { key: "today", Icon: IconShoppingCart },
  { key: "pending", Icon: IconClock },
  { key: "shipping", Icon: IconTruck },
] as const;

async function Overview() {
  const overview = await getAdminDashboardOverview();
  if (!overview) redirect("/admin/dang-nhap");
  const { counts, day, recentOrders } = overview;
  return (
    <Workspace
      title="Tổng quan"
      actions={
        <span className="muted inline-icon">
          <IconCalendar size={17} />
          {adminDate(day)}
        </span>
      }
    >
      <div className="stack overview">
        <section className="metrics" aria-label="Tình hình đơn hàng">
          {metrics.map(({ key, Icon }) => (
            <Link
              className="card metric"
              key={key}
              href={`/admin/don-hang?loc=${key}`}
            >
              <span className="metric-icon">
                <Icon size={24} stroke={1.7} />
              </span>
              <span>
                {orderScopes[key]}
                <strong>{counts[key].toLocaleString("vi-VN")}</strong>
              </span>
              <IconArrowRight size={17} aria-hidden="true" />
            </Link>
          ))}
        </section>
        <section className="card latest">
          <div className="card-header">
            <h2 className="card-title">Đơn hàng gần đây</h2>
            <Link href="/admin/don-hang" className="inline-icon">
              Xem tất cả <IconArrowRight size={16} />
            </Link>
          </div>
          {!recentOrders.length ? (
            <p className="empty">Chưa có đơn hàng.</p>
          ) : (
            <ul>
              {recentOrders.map((order) => (
                <li key={order.id}>
                  <Link
                    className="order-preview"
                    href={`/admin/don-hang/${order.id}`}
                  >
                    <span className="order-code">{order.code}</span>
                    <span className="customer">{order.full_name}</span>
                    <time className="muted" dateTime={order.created_at}>
                      {orderTime(order.created_at)} ·{" "}
                      {adminDate(order.created_at) === adminDate(day)
                        ? "Hôm nay"
                        : adminDate(order.created_at)}
                    </time>
                    <strong>{formatPrice(order.total)}</strong>
                    <OrderBadge status={order.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <Suspense fallback={null}>
          <Sales />
        </Suspense>
      </div>
    </Workspace>
  );
}
export default function Page() {
  return (
    <Suspense
      fallback={
        <Workspace title="Tổng quan">
          <p role="status">Đang tải đơn hàng…</p>
        </Workspace>
      }
    >
      <Overview />
    </Suspense>
  );
}
