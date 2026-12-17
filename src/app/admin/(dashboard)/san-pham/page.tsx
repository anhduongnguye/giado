import { IconCategory, IconPackage, IconPlus } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Workspace } from "@/components/admin/workspace";
import { productSummary } from "@/features/admin-products/product-summary";
import { getAdminProductCategories } from "@/server/admin/admin-product-categories.service";
import { getAdminProducts } from "@/server/admin/admin-products.service";
import { ProductTable } from "./product-table";

export const metadata: Metadata = { title: "Sản phẩm | Quản trị" };
async function Products() {
  const [products, categories] = await Promise.all([
    getAdminProducts(),
    getAdminProductCategories(),
  ]);
  if (!products || !categories) redirect("/admin/dang-nhap");
  const available = categories.filter((c) => c.isActive);
  return (
    <Workspace
      title="Sản phẩm"
      actions={
        products.length > 0 && (
          <Link href="/admin/san-pham/them" className="btn btn-primary">
            <IconPlus size={17} />
            Thêm sản phẩm
          </Link>
        )
      }
    >
      {!products.length ? (
        <section className="card empty catalog-empty">
          <span className="avatar">
            <IconPackage size={36} stroke={1.5} />
          </span>
          <h2 className="empty-title">Chưa có sản phẩm</h2>
          <p>
            {available.length
              ? `Đã có ${available.length} danh mục đang hiển thị. Bạn có thể lưu sản phẩm ở trạng thái ẩn trước khi mở bán.`
              : "Thêm hoặc bật hiển thị một danh mục trước khi tạo sản phẩm."}
          </p>
          <div className="actions">
            <Link href="/admin/danh-muc" className="btn">
              <IconCategory size={17} />
              Quản lý danh mục
            </Link>
            {available.length > 0 && (
              <Link href="/admin/san-pham/them" className="btn btn-primary">
                <IconPlus size={17} />
                Thêm sản phẩm đầu tiên
              </Link>
            )}
          </div>
        </section>
      ) : (
        <ProductTable
          products={products.map(productSummary)}
          categories={categories.map(({ name, slug }) => ({ name, slug }))}
        />
      )}
    </Workspace>
  );
}
export default function AdminProductsPage() {
  return (
    <Suspense
      fallback={
        <Workspace title="Sản phẩm">
          <p role="status">Đang tải sản phẩm…</p>
        </Workspace>
      }
    >
      <Products />
    </Suspense>
  );
}
