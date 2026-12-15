import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { setProductCategoryStatusAction } from "@/features/admin-product-categories/product-category-status.action";
import { AdminPageHeader } from "@/features/admin-shell/components/admin-page-header";
import { getAdminProductCategoryBySlug } from "@/server/admin/admin-product-categories.service";
import { getAdminProducts } from "@/server/admin/admin-products.service";

export const metadata: Metadata = { title: "Chi tiết danh mục | Quản trị" };

async function AdminProductCategory({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [category, products] = await Promise.all([
    getAdminProductCategoryBySlug(slug),
    getAdminProducts(),
  ]);
  if (category === undefined) redirect("/admin/dang-nhap");
  if (!products) redirect("/admin/dang-nhap");
  if (!category) notFound();
  const productCount = products.filter(
    (product) => product.category === category.slug,
  ).length;

  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <div className="flex flex-wrap items-center gap-3">
          <CardTitle className="text-2xl">{category.name}</CardTitle>
          <Badge variant="outline">
            {category.isActive ? "Đang hiển thị" : "Đang ẩn"}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          {category.description || "Chưa có mô tả danh mục."}
        </p>
      </CardHeader>
      <CardContent className="space-y-5">
        <dl className="grid gap-4 border-t pt-4 text-sm sm:grid-cols-2">
          <div className="space-y-1">
            <dt className="text-muted-foreground">Mã URL</dt>
            <dd className="font-mono">{category.slug}</dd>
          </div>
          <div className="space-y-1">
            <dt className="text-muted-foreground">Thứ tự ưu tiên</dt>
            <dd>{category.priority}</dd>
          </div>
          <div className="space-y-1">
            <dt className="text-muted-foreground">Sản phẩm đang gắn</dt>
            <dd>{productCount}</dd>
          </div>
          <div className="space-y-1">
            <dt className="text-muted-foreground">Tạo lúc</dt>
            <dd>
              {new Date(category.createdAt).toLocaleDateString("vi-VN", {
                timeZone: "Asia/Ho_Chi_Minh",
              })}
            </dd>
          </div>
        </dl>
        <div className="flex flex-wrap gap-2 border-t pt-4">
          <Button
            render={<Link href={`/admin/danh-muc/${category.slug}/sua`} />}
            size="lg"
          >
            Chỉnh sửa
          </Button>
          <form action={setProductCategoryStatusAction}>
            <input name="categorySlug" type="hidden" value={category.slug} />
            <input
              name="isActive"
              type="hidden"
              value={category.isActive ? "false" : "true"}
            />
            <Button size="lg" type="submit" variant="outline">
              {category.isActive ? "Ẩn danh mục" : "Hiển thị lại"}
            </Button>
          </form>
          <Link
            className={buttonVariants({ variant: "outline", size: "lg" })}
            href={`/san-pham?danh-muc=${category.slug}`}
            target="_blank"
          >
            Xem ngoài trang
          </Link>
        </div>
        <p className="text-xs leading-5 text-muted-foreground">
          Ẩn danh mục sẽ gỡ nó khỏi trang chủ và bộ lọc. Sản phẩm, đơn hàng và
          liên kết danh mục vẫn được giữ lại; bạn có thể hiển thị lại sau.
        </p>
      </CardContent>
    </Card>
  );
}

export default function AdminProductCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <Link
        href="/admin/danh-muc"
        className={buttonVariants({ variant: "link", size: "sm" })}
      >
        Về danh sách danh mục
      </Link>
      <AdminPageHeader title="Chi tiết danh mục" />
      <Suspense fallback={<p role="status">Đang tải danh mục…</p>}>
        <AdminProductCategory params={params} />
      </Suspense>
    </div>
  );
}
