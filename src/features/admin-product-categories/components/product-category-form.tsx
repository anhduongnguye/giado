"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveProductCategoryAction } from "@/features/admin-product-categories/product-category-form.action";
import type { ProductCategoryFormState } from "@/features/admin-product-categories/product-category-form.types";
import type { ProductCategory } from "@/features/products/product.types";

const initialState: ProductCategoryFormState = {};

export function ProductCategoryForm({
  category,
  defaultPriority = 0,
}: {
  category?: ProductCategory;
  defaultPriority?: number;
}) {
  const [state, formAction, pending] = useActionState(
    saveProductCategoryAction,
    initialState,
  );

  return (
    <form action={formAction} className="w-full max-w-3xl" noValidate>
      <Card className="gap-6 p-6">
        {category && (
          <input name="categorySlug" type="hidden" value={category.slug} />
        )}
        {state.message && (
          <p
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            role="alert"
          >
            {state.message}
          </p>
        )}

        <div className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="name">Tên danh mục</Label>
            <Input
              id="name"
              name="name"
              type="text"
              maxLength={120}
              defaultValue={state.values?.name ?? category?.name ?? ""}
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
            <Label htmlFor="description">Mô tả danh mục</Label>
            <Textarea
              id="description"
              name="description"
              rows={4}
              maxLength={500}
              defaultValue={
                state.values?.description ?? category?.description ?? ""
              }
              aria-invalid={state.fieldErrors?.description ? true : undefined}
              aria-describedby={
                state.fieldErrors?.description ? "description-error" : undefined
              }
            />
            {state.fieldErrors?.description && (
              <p className="text-sm text-destructive" id="description-error">
                {state.fieldErrors.description}
              </p>
            )}
          </div>

          <div className="max-w-xs space-y-2">
            <Label htmlFor="priority">Thứ tự ưu tiên</Label>
            <Input
              id="priority"
              name="priority"
              type="number"
              min={0}
              max={9999}
              step={1}
              inputMode="numeric"
              defaultValue={
                state.values?.priority ??
                String(category?.priority ?? defaultPriority)
              }
              aria-invalid={state.fieldErrors?.priority ? true : undefined}
              aria-describedby={
                state.fieldErrors?.priority ? "priority-error" : undefined
              }
              required
            />
            {state.fieldErrors?.priority && (
              <p className="text-sm text-destructive" id="priority-error">
                {state.fieldErrors.priority}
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
                state.values?.isActive ?? category?.isActive ?? true
              }
            />
            <span>
              <span className="block text-sm font-medium">
                Hiển thị danh mục công khai
              </span>
              <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                Danh mục ẩn sẽ không xuất hiện trong bộ lọc và trang chủ.
              </span>
            </span>
          </label>
        </div>

        {category ? (
          <p className="text-xs text-muted-foreground">
            Mã URL: <span className="font-mono">{category.slug}</span> (giữ cố
            định để không làm gãy liên kết cũ)
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">
            Mã URL sẽ được tạo tự động từ tên và giữ cố định sau khi lưu.
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3 border-t pt-5">
          <Button type="submit" disabled={pending} size="lg">
            {pending ? "Đang lưu…" : category ? "Lưu thay đổi" : "Tạo danh mục"}
          </Button>
          <Link
            className={buttonVariants({ variant: "ghost", size: "lg" })}
            href={
              category ? `/admin/danh-muc/${category.slug}` : "/admin/danh-muc"
            }
          >
            Hủy
          </Link>
        </div>
      </Card>
    </form>
  );
}
