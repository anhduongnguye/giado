import type { Metadata } from "next";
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
import { getAdminProductCategories } from "@/server/admin/admin-product-categories.service";
import { getAdminProducts } from "@/server/admin/admin-products.service";

export const metadata: Metadata = { title: "Danh mục sản phẩm | Quản trị" };

async function AdminCategories() {
  const [categories, products] = await Promise.all([
    getAdminProductCategories(),
    getAdminProducts(),
  ]);
  if (!categories || !products) redirect("/admin/dang-nhap");
  const productCounts = products.reduce<Map<string, number>>(
    (counts, product) => {
      counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
      return counts;
    },
    new Map(),
  );

  if (categories.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
          <p className="text-sm text-muted-foreground">
            Chưa có danh mục sản phẩm.
          </p>
          <Button render={<Link href="/admin/danh-muc/them" />}>
            Thêm danh mục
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
                <TableHead>Danh mục</TableHead>
                <TableHead>Ưu tiên</TableHead>
                <TableHead>Sản phẩm</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Hành động</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((category) => (
                <TableRow key={category.slug}>
                  <TableCell>
                    <div className="min-w-0 space-y-1">
                      <Link
                        className={buttonVariants({
                          variant: "link",
                          size: "sm",
                          className: "h-auto p-0 font-medium",
                        })}
                        href={`/admin/danh-muc/${category.slug}`}
                      >
                        {category.name}
                      </Link>
                      <p className="font-mono text-xs text-muted-foreground">
                        {category.slug}
                      </p>
                      {category.description && (
                        <p className="max-w-2xl text-sm text-muted-foreground">
                          {category.description}
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{category.priority}</TableCell>
                  <TableCell>{productCounts.get(category.slug) ?? 0}</TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {category.isActive ? "Đang hiển thị" : "Đang ẩn"}
                    </Badge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-right">
                    <div className="flex justify-end gap-1">
                      <Link
                        className={buttonVariants({
                          variant: "ghost",
                          size: "sm",
                        })}
                        href={`/admin/danh-muc/${category.slug}`}
                      >
                        Chi tiết
                      </Link>
                      <Link
                        className={buttonVariants({
                          variant: "ghost",
                          size: "sm",
                        })}
                        href={`/admin/danh-muc/${category.slug}/sua`}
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

export default function AdminCategoriesPage() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <AdminPageHeader
        title="Danh mục sản phẩm"
        description="Quản lý tên, mô tả, thứ tự và trạng thái hiển thị của danh mục."
        actions={
          <Button render={<Link href="/admin/danh-muc/them" />} size="lg">
            Thêm danh mục
          </Button>
        }
      />
      <Suspense fallback={<p role="status">Đang tải danh mục…</p>}>
        <AdminCategories />
      </Suspense>
    </div>
  );
}
