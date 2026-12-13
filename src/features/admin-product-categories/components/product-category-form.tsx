"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { ProductCategory } from "@/features/products/product.types";
import { saveProductCategoryAction } from "@/features/admin-product-categories/product-category-form.action";
import type { ProductCategoryFormState } from "@/features/admin-product-categories/product-category-form.types";

const initialState: ProductCategoryFormState = {};
const fieldClassName =
  "block w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm focus:border-neutral-900 focus:outline-2 focus:outline-neutral-900";

export function ProductCategoryForm({
  category,
  defaultSortOrder = 0,
}: {
  category?: ProductCategory;
  defaultSortOrder?: number;
}) {
  const [state, formAction, pending] = useActionState(
    saveProductCategoryAction,
    initialState,
  );

  return (
    <form action={formAction} className="max-w-2xl space-y-6" noValidate>
      {category && (
        <input name="categorySlug" type="hidden" value={category.slug} />
      )}
      {state.message && (
        <p
          className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          {state.message}
        </p>
      )}

      <div className="space-y-5">
        <div className="space-y-2">
          <label className="block text-sm font-medium" htmlFor="name">
            Tên danh mục
          </label>
          <input
            className={fieldClassName}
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
            <p className="text-sm text-red-700" id="name-error">
              {state.fieldErrors.name}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium" htmlFor="description">
            Mô tả danh mục
          </label>
          <textarea
            className={fieldClassName}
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
            <p className="text-sm text-red-700" id="description-error">
              {state.fieldErrors.description}
            </p>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="block text-sm font-medium" htmlFor="label">
              Nhãn ngắn
            </label>
            <input
              className={fieldClassName}
              id="label"
              name="label"
              type="text"
              maxLength={60}
              placeholder="VD: XE MÁY"
              defaultValue={state.values?.label ?? category?.label ?? ""}
              aria-invalid={state.fieldErrors?.label ? true : undefined}
              aria-describedby={
                state.fieldErrors?.label ? "label-error" : undefined
              }
              required
            />
            {state.fieldErrors?.label && (
              <p className="text-sm text-red-700" id="label-error">
                {state.fieldErrors.label}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium" htmlFor="sortOrder">
              Vị trí hiển thị
            </label>
            <input
              className={fieldClassName}
              id="sortOrder"
              name="sortOrder"
              type="number"
              min={0}
              max={9999}
              step={1}
              inputMode="numeric"
              defaultValue={
                state.values?.sortOrder ??
                String(category?.sortOrder ?? defaultSortOrder)
              }
              aria-invalid={state.fieldErrors?.sortOrder ? true : undefined}
              aria-describedby={
                state.fieldErrors?.sortOrder ? "sort-order-error" : undefined
              }
              required
            />
            {state.fieldErrors?.sortOrder && (
              <p className="text-sm text-red-700" id="sort-order-error">
                {state.fieldErrors.sortOrder}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-neutral-200 bg-white p-4">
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
            <span className="mt-1 block text-xs leading-5 text-neutral-500">
              Danh mục ẩn sẽ không xuất hiện trong bộ lọc và trang chủ.
            </span>
          </span>
        </label>
      </div>

      {category ? (
        <p className="text-xs text-neutral-500">
          Mã URL: <span className="font-mono">{category.slug}</span> (giữ cố
          định để không làm gãy liên kết cũ)
        </p>
      ) : (
        <p className="text-xs text-neutral-500">
          Mã URL sẽ được tạo tự động từ tên và giữ cố định sau khi lưu.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 border-t border-neutral-200 pt-5">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 disabled:opacity-60"
        >
          {pending ? "Đang lưu…" : category ? "Lưu thay đổi" : "Tạo danh mục"}
        </button>
        <Link
          className="rounded-lg px-4 py-2.5 text-sm font-medium text-neutral-600 hover:bg-neutral-100"
          href={
            category ? `/admin/danh-muc/${category.slug}` : "/admin/danh-muc"
          }
        >
          Hủy
        </Link>
      </div>
    </form>
  );
}
