import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { setProductStatusAction } from "@/features/admin-products/product-status.action";
import { AdminPageHeader } from "@/features/admin-shell/components/admin-page-header";
import { formatPrice } from "@/features/products/format-price";
import { getAdminProductCategories } from "@/server/admin/admin-product-categories.service";
import { getAdminProductById } from "@/server/admin/admin-products.service";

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

  return (
    <div
      className={
        product.image
          ? "grid items-start gap-6 md:grid-cols-[20rem_minmax(0,1fr)]"
          : "max-w-xl"
      }
    >
      {product.image && (
        <div className="relative aspect-4/3 overflow-hidden rounded-xl bg-stone-100">
          <Image
            src={product.image}
            alt={product.imageAlt}
            className="object-cover"
            fill
            sizes="(min-width: 768px) 320px, 90vw"
          />
        </div>
      )}
      <Card className="min-w-0">
        <CardContent className="space-y-4 pt-6">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold">{product.name}</h1>
            <Badge variant="outline">
              {product.isActive ? "Đang mở bán" : "Đang ẩn"}
            </Badge>
          </div>
          {product.summary && (
            <p className="text-muted-foreground">{product.summary}</p>
          )}
          <p className="text-xl font-semibold">
            {product.price > 0 ? formatPrice(product.price) : "Chưa có giá"}
          </p>
          <p className="whitespace-pre-line text-muted-foreground">
            {product.description || "Chưa có mô tả."}
          </p>
          {product.features.length > 0 && (
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {product.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          )}
          <dl className="grid gap-3 border-t pt-4 text-sm sm:grid-cols-2">
            <div className="space-y-1">
              <dt className="text-muted-foreground">Danh mục</dt>
              <dd>{categoryName}</dd>
            </div>
            <div className="space-y-1">
              <dt className="text-muted-foreground">Mã sản phẩm</dt>
              <dd className="font-mono text-xs">{product.id}</dd>
            </div>
            <div className="space-y-1">
              <dt className="text-muted-foreground">Đường dẫn</dt>
              <dd>{product.slug}</dd>
            </div>
            <div className="space-y-1">
              <dt className="text-muted-foreground">Ảnh thay thế</dt>
              <dd>{product.imageAlt || "Chưa có"}</dd>
            </div>
          </dl>
          <div className="flex flex-wrap gap-2 border-t pt-4">
            <Button
              render={<Link href={`/admin/san-pham/${product.id}/sua`} />}
              size="lg"
            >
              Chỉnh sửa
            </Button>
            <form action={setProductStatusAction}>
              <input name="productId" type="hidden" value={product.id} />
              <input
                name="isActive"
                type="hidden"
                value={product.isActive ? "false" : "true"}
              />
              <Button size="lg" type="submit" variant="outline">
                {product.isActive ? "Ngừng bán" : "Mở bán lại"}
              </Button>
            </form>
          </div>
          <p className="text-xs leading-5 text-muted-foreground">
            Ngừng bán sẽ ẩn sản phẩm khỏi trang công khai và giữ nguyên sản phẩm
            trong đơn hàng cũ. Bạn có thể mở bán lại bất cứ lúc nào.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function AdminProductPage({
  params,
}: PageProps<"/admin/san-pham/[id]">) {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <Link
        href="/admin/san-pham"
        className={buttonVariants({ variant: "link", size: "sm" })}
      >
        Về danh sách sản phẩm
      </Link>
      <AdminPageHeader title="Chi tiết sản phẩm" />
      <Suspense fallback={<p role="status">Đang tải chi tiết sản phẩm…</p>}>
        <AdminProduct params={params} />
      </Suspense>
    </div>
  );
}
