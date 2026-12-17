import { IconCategoryPlus, IconListDetails } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CategoryTable } from "@/features/admin-product-categories/components/category-table";
import "@/components/admin/admin-tabler.scss";
import "./category-list.scss";
import {
  getAdminCategoryProductStats,
  getAdminProductCategories,
} from "@/server/admin/admin-product-categories.service";

export const metadata: Metadata = { title: "Danh mục sản phẩm | Quản trị" };

async function AdminCategories() {
  const [categories, stats] = await Promise.all([
    getAdminProductCategories(),
    getAdminCategoryProductStats(),
  ]);
  if (!categories || !stats) redirect("/admin/dang-nhap");

  if (categories.length === 0) {
    return (
      <div className="empty">
        <div className="empty-icon">
          <IconListDetails className="icon" aria-hidden="true" />
        </div>
        <p className="empty-title">Chưa có danh mục sản phẩm</p>
        <p className="empty-subtitle">
          Chọn “Thêm danh mục” để tạo danh mục đầu tiên.
        </p>
      </div>
    );
  }

  return <CategoryTable categories={categories} stats={stats} />;
}

export default function AdminCategoriesPage() {
  return (
    <div className="admin-tabler category-list">
      <div className="card">
        <div className="card-header flex-wrap justify-between gap-3">
          <h1 className="card-title">Danh mục sản phẩm</h1>
          <Link className="btn btn-primary" href="/admin/danh-muc/them">
            <IconCategoryPlus className="icon" aria-hidden="true" />
            <span>Thêm danh mục</span>
          </Link>
        </div>
        <Suspense
          fallback={
            <div className="card-body" role="status">
              Đang tải danh mục…
            </div>
          }
        >
          <AdminCategories />
        </Suspense>
      </div>
    </div>
  );
}
