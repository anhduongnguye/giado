import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AdminPageHeader } from "@/features/admin-shell/components/admin-page-header";
import { formatPrice } from "@/features/products/format-price";
import { getAdminProductCategories } from "@/server/admin/admin-product-categories.service";
import { getAdminProducts } from "@/server/admin/admin-products.service";

export const metadata: Metadata = { title: "Sản phẩm | Quản trị" };

async function AdminProducts() {
  const [products, categories] = await Promise.all([
    getAdminProducts(),
    getAdminProductCategories(),
  ]);
  if (!products || !categories) redirect("/admin/dang-nhap");
  const categoryNames = new Map(
    categories.map((category) => [category.slug, category.name]),
  );
  if (products.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
          <p className="text-sm text-muted-foreground">
            Chưa có sản phẩm trong danh mục.
          </p>
          <Button render={<Link href="/admin/san-pham/them" />}>
            Thêm sản phẩm
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="gap-0 py-0">
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table className="min-w-[760px]">
            <TableHeader>
              <TableRow>
                <TableHead>Sản phẩm</TableHead>
                <TableHead>Giá bán</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Hành động</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    <div className="flex items-center gap-4">
                      {product.image && (
                        <Image
                          src={product.image}
                          alt={product.imageAlt}
                          width={56}
                          height={56}
                          className="size-14 shrink-0 rounded-md object-cover"
                        />
                      )}
                      <div className="min-w-0 space-y-1">
                        <Link
                          href={`/admin/san-pham/${product.id}`}
                          className={buttonVariants({
                            variant: "link",
                            size: "sm",
                            className: "h-auto p-0 font-medium",
                          })}
                        >
                          {product.name}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {categoryNames.get(product.category) ??
                            product.category}
                        </p>
                        {product.summary && (
                          <p className="line-clamp-2 text-sm text-muted-foreground">
                            {product.summary}
                          </p>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap font-medium">
                    {product.price > 0 ? formatPrice(product.price) : "—"}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {product.isActive ? "Đang mở bán" : "Đang ẩn"}
                    </Badge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-right">
                    <div className="flex justify-end gap-1">
                      <Link
                        className={buttonVariants({
                          variant: "ghost",
                          size: "sm",
                        })}
                        href={`/admin/san-pham/${product.id}`}
                      >
                        Chi tiết
                      </Link>
                      <Link
                        className={buttonVariants({
                          variant: "ghost",
                          size: "sm",
                        })}
                        href={`/admin/san-pham/${product.id}/sua`}
                      >
                        Sửa
                      </Link>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdminProductsPage() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <AdminPageHeader
        title="Danh sách sản phẩm"
        actions={
          <Button render={<Link href="/admin/san-pham/them" />} size="lg">
            Thêm sản phẩm
          </Button>
        }
      />
      <Suspense fallback={<p role="status">Đang tải danh sách sản phẩm…</p>}>
        <AdminProducts />
      </Suspense>
    </div>
  );
}
