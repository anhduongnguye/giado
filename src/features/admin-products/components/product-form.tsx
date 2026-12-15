"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { saveProductAction } from "@/features/admin-products/product-form.action";
import type { ProductFormState } from "@/features/admin-products/product-form.types";
import type {
  AdminProduct,
  ProductCategory,
} from "@/features/products/product.types";

const initialState: ProductFormState = {};

export function ProductForm({
  product,
  categories,
}: {
  product?: AdminProduct;
  categories: ProductCategory[];
}) {
  const [state, formAction, pending] = useActionState(
    saveProductAction,
    initialState,
  );
  const editing = Boolean(product);

  return (
    <form action={formAction} className="w-full max-w-3xl" noValidate>
      <Card className="gap-6 p-6">
        {product && <input name="productId" type="hidden" value={product.id} />}
        {state.message && (
          <p
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            role="alert"
          >
            {state.message}
          </p>
        )}
        {categories.length === 0 && (
          <p
            className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900"
            role="alert"
          >
            Chưa có danh mục đang hoạt động. Hãy{" "}
            <Link
              className={buttonVariants({
                variant: "link",
                size: "sm",
                className: "h-auto p-0",
              })}
              href="/admin/danh-muc/them"
            >
              tạo danh mục
            </Link>{" "}
            trước khi thêm sản phẩm.
          </p>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="name">Tên sản phẩm</Label>
            <Input
              id="name"
              name="name"
              type="text"
              defaultValue={state.values?.name ?? product?.name ?? ""}
              maxLength={200}
              aria-invalid={state.fieldErrors?.name ? true : undefined}
              aria-describedby={
                state.fieldErrors?.name ? "name-error" : undefined
              }
              required
            />
            {state.fieldErrors?.name && (
              <p className="text-sm text-destructive" id="name-error">
                {state.fieldErrors.name}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Danh mục</Label>
            <Select
              name="category"
              required
              defaultValue={
                state.values?.category ??
                product?.category ??
                categories[0]?.slug ??
                ""
              }
            >
              <SelectTrigger
                aria-describedby={
                  state.fieldErrors?.category ? "category-error" : undefined
                }
                aria-invalid={state.fieldErrors?.category ? true : undefined}
                className="w-full"
                id="category"
              >
                <SelectValue placeholder="Chọn danh mục" />
              </SelectTrigger>
              <SelectContent>
                {categories.length === 0 ? (
                  <SelectItem value="" disabled>
                    Chưa có danh mục đang hoạt động
                  </SelectItem>
                ) : (
                  categories.map((category) => (
                    <SelectItem key={category.slug} value={category.slug}>
                      {category.name}
                      {category.isActive ? "" : " (Đang ẩn)"}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            {state.fieldErrors?.category && (
              <p className="text-sm text-destructive" id="category-error">
                {state.fieldErrors.category}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="price">Giá bán (VNĐ)</Label>
            <Input
              id="price"
              name="price"
              type="number"
              min={1}
              max={2_147_483_647}
              step={1}
              inputMode="numeric"
              placeholder="100000"
              defaultValue={
                state.values?.price ??
                (product?.price ? String(product.price) : "")
              }
              aria-invalid={state.fieldErrors?.price ? true : undefined}
              aria-describedby={
                state.fieldErrors?.price ? "price-error" : undefined
              }
              required
            />
            {state.fieldErrors?.price && (
              <p className="text-sm text-destructive" id="price-error">
                {state.fieldErrors.price}
              </p>
            )}
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="summary">Mô tả ngắn</Label>
            <Textarea
              id="summary"
              name="summary"
              rows={2}
              maxLength={500}
              defaultValue={state.values?.summary ?? product?.summary ?? ""}
              aria-invalid={state.fieldErrors?.summary ? true : undefined}
              aria-describedby={
                state.fieldErrors?.summary ? "summary-error" : undefined
              }
            />
            {state.fieldErrors?.summary && (
              <p className="text-sm text-destructive" id="summary-error">
                {state.fieldErrors.summary}
              </p>
            )}
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="description">Mô tả chi tiết</Label>
            <Textarea
              id="description"
              name="description"
              rows={6}
              maxLength={5000}
              defaultValue={
                state.values?.description ?? product?.description ?? ""
              }
              aria-invalid={state.fieldErrors?.description ? true : undefined}
              aria-describedby={
                state.fieldErrors?.description ? "description-error" : undefined
              }
              required
            />
            {state.fieldErrors?.description && (
              <p className="text-sm text-destructive" id="description-error">
                {state.fieldErrors.description}
              </p>
            )}
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="image">Ảnh sản phẩm</Label>
            <Input
              id="image"
              name="image"
              type="text"
              maxLength={500}
              placeholder="/images/products/ten-anh.jpg"
              defaultValue={state.values?.image ?? product?.image ?? ""}
              aria-invalid={state.fieldErrors?.image ? true : undefined}
              aria-describedby={
                state.fieldErrors?.image
                  ? "image-help image-error"
                  : "image-help"
              }
            />
            <p
              className="text-xs leading-5 text-muted-foreground"
              id="image-help"
            >
              Dùng đường dẫn ảnh trong dự án hoặc URL ảnh thuộc Supabase
              Storage.
            </p>
            {state.fieldErrors?.image && (
              <p className="text-sm text-destructive" id="image-error">
                {state.fieldErrors.image}
              </p>
            )}
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="imageAlt">Mô tả ảnh</Label>
            <Input
              id="imageAlt"
              name="imageAlt"
              type="text"
              maxLength={240}
              defaultValue={state.values?.imageAlt ?? product?.imageAlt ?? ""}
              aria-invalid={state.fieldErrors?.imageAlt ? true : undefined}
              aria-describedby={
                state.fieldErrors?.imageAlt ? "image-alt-error" : undefined
              }
            />
            {state.fieldErrors?.imageAlt && (
              <p className="text-sm text-destructive" id="image-alt-error">
                {state.fieldErrors.imageAlt}
              </p>
            )}
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="features">Đặc điểm sản phẩm</Label>
            <Textarea
              id="features"
              name="features"
              rows={4}
              maxLength={4000}
              placeholder={
                "Chân đế chắc chắn\nĐiều chỉnh góc nhìn\nGấp gọn dễ mang theo"
              }
              defaultValue={
                state.values?.features ?? product?.features.join("\n") ?? ""
              }
              aria-invalid={state.fieldErrors?.features ? true : undefined}
              aria-describedby={
                state.fieldErrors?.features
                  ? "features-help features-error"
                  : "features-help"
              }
            />
            <p className="text-xs text-muted-foreground" id="features-help">
              Mỗi đặc điểm nhập trên một dòng.
            </p>
            {state.fieldErrors?.features && (
              <p className="text-sm text-destructive" id="features-error">
                {state.fieldErrors.features}
              </p>
            )}
          </div>
        </div>

        <div className="rounded-lg border p-4">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              className="mt-1 size-4 accent-neutral-900"
              name="isActive"
              type="checkbox"
              defaultChecked={
                state.values?.isActive ?? product?.isActive ?? false
              }
            />
            <span>
              <span className="block text-sm font-medium">
                Mở bán công khai
              </span>
              <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                Sản phẩm chưa mở bán chỉ hiển thị trong trang quản trị.
              </span>
            </span>
          </label>
        </div>

        {product && (
          <p className="text-xs text-muted-foreground">
            Mã URL: <span className="font-mono">{product.slug}</span> (giữ
            nguyên để không làm hỏng liên kết sản phẩm cũ)
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3 border-t pt-5">
          <Button
            type="submit"
            disabled={pending || categories.length === 0}
            size="lg"
          >
            {pending ? "Đang lưu…" : editing ? "Lưu thay đổi" : "Tạo sản phẩm"}
          </Button>
          <Link
            className={buttonVariants({ variant: "ghost", size: "lg" })}
            href={product ? `/admin/san-pham/${product.id}` : "/admin/san-pham"}
          >
            Hủy
          </Link>
        </div>
      </Card>
    </form>
  );
}
