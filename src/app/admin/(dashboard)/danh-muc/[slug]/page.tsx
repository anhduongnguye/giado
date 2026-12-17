import {
  IconArrowLeft,
  IconExternalLink,
  IconPencil,
  IconShoppingBag,
} from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import "@/components/admin/admin-tabler.scss";
import { CategoryStatusAction } from "@/features/admin-product-categories/components/category-table";
import { CategoryThumbnail } from "@/features/products/components/category-thumbnail";
import {
  getAdminCategoryProductStats,
  getAdminProductCategoryBySlug,
} from "@/server/admin/admin-product-categories.service";

export const metadata: Metadata = { title: "Chi tiết danh mục | Quản trị" };

async function AdminProductCategory({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [category, stats] = await Promise.all([
    getAdminProductCategoryBySlug(slug),
    getAdminCategoryProductStats(),
  ]);
  if (category === undefined || !stats) redirect("/admin/dang-nhap");
  if (!category) notFound();
  const count = stats.get(category.slug) ?? { total: 0, active: 0 };

  return (
    <>
      <div className="card mb-3">
        <div className="card-body">
          <div className="row align-items-center">
            <div className="col-auto">
              <CategoryThumbnail
                category={category}
                className="category-thumb category-thumb-lg"
              />
            </div>
            <div className="col">
              <h1 className="page-title">{category.name}</h1>
              <div className="page-subtitle">
                <span className="category-slug">
                  /san-pham?danh-muc={category.slug}
                </span>
              </div>
            </div>
            <div className="col-auto ms-auto d-flex align-items-center">
              {category.isActive ? (
                <span className="status status-green">
                  <span className="status-dot status-dot-animated" /> Đang hiển
                  thị
                </span>
              ) : (
                <span className="status status-yellow">
                  <span className="status-dot" /> Đang ẩn
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="row row-cards">
        <div className="col-md-7">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Thông tin danh mục</h3>
            </div>
            <div className="card-body">
              <div className="datagrid datagrid-horizontal">
                <div className="datagrid-item">
                  <div className="datagrid-title">Mô tả</div>
                  <div className="datagrid-content">
                    {category.description || (
                      <span className="text-secondary">Chưa có mô tả</span>
                    )}
                  </div>
                </div>
                <div className="datagrid-item">
                  <div className="datagrid-title">Thứ tự hiển thị</div>
                  <div className="datagrid-content">{category.priority}</div>
                </div>
                <div className="datagrid-item">
                  <div className="datagrid-title">Mã URL</div>
                  <div className="datagrid-content">
                    <span className="category-slug">{category.slug}</span>
                  </div>
                </div>
                <div className="datagrid-item">
                  <div className="datagrid-title">Ngày tạo</div>
                  <div className="datagrid-content">
                    {new Date(category.createdAt).toLocaleDateString("vi-VN", {
                      timeZone: "Asia/Ho_Chi_Minh",
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-5">
          <div className="card">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <span className="shape shape-md shape-primary">
                  <IconShoppingBag className="icon" aria-hidden="true" />
                </span>
                <div className="ms-3">
                  <div className="text-secondary">Sản phẩm trong danh mục</div>
                  <div className="h2 mb-0">{count.total}</div>
                </div>
              </div>
              <div className="text-secondary mt-2">
                {count.active} sản phẩm đang bán
                {count.total > count.active &&
                  ` · ${count.total - count.active} đang ẩn`}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="btn-list mt-3">
        <Link
          className="btn btn-primary"
          href={`/admin/danh-muc/${category.slug}/sua`}
        >
          <IconPencil className="icon" aria-hidden="true" />
          Chỉnh sửa
        </Link>
        <CategoryStatusAction category={category} />
        <Link
          className="btn btn-ghost-secondary"
          href={`/san-pham?danh-muc=${category.slug}`}
          target="_blank"
          rel="noreferrer"
        >
          <IconExternalLink className="icon" aria-hidden="true" />
          Xem ngoài trang
        </Link>
      </div>
    </>
  );
}

export default function AdminProductCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="admin-tabler category-detail mx-auto w-full max-w-5xl">
      <div className="page-header">
        <div className="row align-items-center">
          <div className="col-auto">
            <Link
              className="btn btn-ghost-secondary btn-icon"
              href="/admin/danh-muc"
              aria-label="Về danh sách danh mục"
            >
              <IconArrowLeft className="icon" aria-hidden="true" />
            </Link>
          </div>
          <div className="col">
            <div className="page-pretitle">Danh mục sản phẩm</div>
          </div>
        </div>
      </div>
      <Suspense fallback={null}>
        <AdminProductCategory params={params} />
      </Suspense>
    </div>
  );
}
