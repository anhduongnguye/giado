import {
  IconExternalLink,
  IconEye,
  IconEyeOff,
  IconPackage,
  IconPencil,
} from "@tabler/icons-react";
import { adminDate, Visibility, Workspace } from "@/components/admin/workspace";
import "@/components/admin/commerce.scss";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { setProductStatusAction } from "@/features/admin-products/product-status.action";
import {
  productLabels,
  productSummary,
} from "@/features/admin-products/product-summary";
import { ArticleContent } from "@/features/blog/components/article-content";
import { variantLabel } from "@/features/products/catalog";
import { formatPrice } from "@/features/products/format-price";
import { getAdminProductCategories } from "@/server/admin/admin-product-categories.service";
import { getAdminProductById } from "@/server/admin/admin-products.service";

const variantColumns = [
  "Phiên bản",
  "SKU",
  "Giá bán",
  "Giá gốc",
  "Giá nhập",
  "Tồn kho",
  "Trạng thái",
];
export const metadata: Metadata = { title: "Chi tiết sản phẩm | Quản trị" };

async function AdminProduct({
  params,
}: Pick<PageProps<"/admin/san-pham/[id]">, "params">) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    getAdminProductById(id),
    getAdminProductCategories(),
  ]);
  if (product === undefined) redirect("/admin/dang-nhap");
  if (!categories) redirect("/admin/dang-nhap");
  if (!product) notFound();
  const categoryName =
    categories.find((category) => category.slug === product.category)?.name ??
    product.category;

  const summary = productSummary(product);
  const Toggle = product.isActive ? IconEyeOff : IconEye;
  return (
    <Workspace
      title={product.name}
      back={{ href: "/admin/san-pham", label: "Sản phẩm" }}
      actions={
        <div className="actions">
          {product.isActive && (
            <Link
              href={`/san-pham/${product.slug}`}
              className="btn"
              target="_blank"
              rel="noreferrer"
            >
              <IconExternalLink size={17} />
              Xem trên cửa hàng
            </Link>
          )}
          <Link
            className="btn btn-primary"
            href={`/admin/san-pham/${product.id}/sua`}
          >
            <IconPencil size={17} />
            Chỉnh sửa
          </Link>
        </div>
      }
    >
      <div className="stack">
        <section className="card card-body product-overview">
          <div className="cover">
            {product.image ? (
              <Image
                src={product.image}
                fill
                unoptimized
                alt={product.imageAlt}
              />
            ) : (
              <IconPackage size={40} />
            )}
          </div>
          <div className="stack">
            <div className="split">
              <div className="actions">
                <span className="status" data-tone={summary.status}>
                  <span className="status-dot" />
                  {productLabels[summary.status]}
                </span>
                {product.is_featured && <span className="muted">Nổi bật</span>}
              </div>
              <form action={setProductStatusAction}>
                <input type="hidden" name="productId" value={product.id} />
                <input
                  type="hidden"
                  name="isActive"
                  value={String(!product.isActive)}
                />
                <button className="btn" type="submit">
                  <Toggle size={17} />
                  {product.isActive ? "Ngừng bán" : "Mở bán lại"}
                </button>
              </form>
            </div>
            <dl className="facts">
              <div>
                <dt>Giá bán</dt>
                <dd>{summary.price}</dd>
              </div>
              <div>
                <dt>Tồn kho</dt>
                <dd>{summary.stock}</dd>
              </div>
              <div>
                <dt>Danh mục</dt>
                <dd>{categoryName}</dd>
              </div>
              <div>
                <dt>Thương hiệu</dt>
                <dd>{product.brand || "—"}</dd>
              </div>
              <div>
                <dt>Bảo hành</dt>
                <dd>
                  {product.warranty ? `${product.warranty} tháng` : "Không"}
                </dd>
              </div>
              <div>
                <dt>Cập nhật</dt>
                <dd>{adminDate(product.updated_at)}</dd>
              </div>
            </dl>
            {product.summary && <p>{product.summary}</p>}
          </div>
        </section>
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Phiên bản và tồn kho</h2>
            <span className="muted">{product.variants.length} phiên bản</span>
          </div>
          <div className="table-responsive">
            <table className="table table-vcenter card-table detail-variants">
              <thead>
                <tr>
                  {variantColumns.map((label) => (
                    <th key={label} scope="col">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {product.variants.map((v) => (
                  <tr key={v.id}>
                    <td data-label={variantColumns[0]}>
                      <span className="inline-icon">
                        {v.image && (
                          <Image
                            src={v.image}
                            width={36}
                            height={36}
                            alt=""
                            unoptimized
                          />
                        )}
                        {variantLabel(v.options) || "Mặc định"}
                      </span>
                    </td>
                    <td data-label={variantColumns[1]}>{v.sku}</td>
                    <td data-label={variantColumns[2]}>
                      {formatPrice(v.price)}
                    </td>
                    <td data-label={variantColumns[3]}>
                      {v.compare_at_price == null
                        ? "—"
                        : formatPrice(v.compare_at_price)}
                    </td>
                    <td data-label={variantColumns[4]}>
                      {v.cost_price == null ? "—" : formatPrice(v.cost_price)}
                    </td>
                    <td data-label={variantColumns[5]}>
                      {v.stock ?? "Chưa theo dõi"}
                    </td>
                    <td data-label={variantColumns[6]}>
                      <Visibility active={v.is_active}>
                        {v.is_active ? "Đã bật" : "Đang ẩn"}
                      </Visibility>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <details className="card card-body product-more">
          <summary className="card-title">Mô tả, hình ảnh và thông số</summary>
          <div className="stack">
            <dl className="facts">
              <div>
                <dt>Mã sản phẩm</dt>
                <dd>{product.id}</dd>
              </div>
              <div>
                <dt>Đường dẫn</dt>
                <dd>/san-pham/{product.slug}</dd>
              </div>
              <div>
                <dt>Mô tả ảnh</dt>
                <dd>{product.imageAlt || "—"}</dd>
              </div>
              {product.specifications.map((s) => (
                <div key={s.name}>
                  <dt>{s.name}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>
            {!!product.gallery.length && (
              <div className="actions">
                {product.gallery.map((g) => (
                  <Image
                    key={g.image}
                    src={g.image}
                    alt={g.alt}
                    width={100}
                    height={100}
                    unoptimized
                  />
                ))}
              </div>
            )}
            {!!product.features.length && (
              <ul className="list-disc pl-5">
                {product.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            )}
            {product.content ? (
              <ArticleContent doc={product.content} />
            ) : (
              <p>{product.description || "Chưa có mô tả."}</p>
            )}
          </div>
        </details>
      </div>
    </Workspace>
  );
}
export default function AdminProductPage({
  params,
}: PageProps<"/admin/san-pham/[id]">) {
  return (
    <Suspense fallback={<p role="status">Đang tải sản phẩm…</p>}>
      <AdminProduct params={params} />
    </Suspense>
  );
}
