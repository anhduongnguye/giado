"use client";

import Link from "next/link";
import { useActionState } from "react";
import type {
  AdminProduct,
  ProductCategory,
} from "@/features/products/product.types";
import { saveProductAction } from "@/features/admin-products/product-form.action";
import type { ProductFormState } from "@/features/admin-products/product-form.types";

const initialState: ProductFormState = {};
const fieldClassName =
  "block w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm focus:border-neutral-900 focus:outline-2 focus:outline-neutral-900";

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
    <form action={formAction} className="max-w-2xl space-y-6" noValidate>
      {product && <input name="productId" type="hidden" value={product.id} />}
      {state.message && (
        <p
          className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800"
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
          <Link className="font-semibold underline" href="/admin/danh-muc/them">
            tạo danh mục
          </Link>{" "}
          trước khi thêm sản phẩm.
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <label className="block text-sm font-medium" htmlFor="name">
            Tên sản phẩm
          </label>
          <input
            className={fieldClassName}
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
            <p className="text-sm text-red-700" id="name-error">
              {state.fieldErrors.name}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium" htmlFor="category">
            Danh mục
          </label>
          <select
            className={fieldClassName}
            id="category"
            name="category"
            defaultValue={
              state.values?.category ??
              product?.category ??
              categories[0]?.slug ??
              ""
            }
            aria-invalid={state.fieldErrors?.category ? true : undefined}
            aria-describedby={
              state.fieldErrors?.category ? "category-error" : undefined
            }
            required
          >
            {categories.length === 0 && (
              <option disabled value="">
                Chưa có danh mục đang hoạt động
              </option>
            )}
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
                {category.isActive ? "" : " (Đang ẩn)"}
              </option>
            ))}
          </select>
          {state.fieldErrors?.category && (
            <p className="text-sm text-red-700" id="category-error">
              {state.fieldErrors.category}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium" htmlFor="price">
            Giá bán (VNĐ)
          </label>
          <input
            className={fieldClassName}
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
            <p className="text-sm text-red-700" id="price-error">
              {state.fieldErrors.price}
            </p>
          )}
        </div>

        <div className="space-y-2 sm:col-span-2">
          <label className="block text-sm font-medium" htmlFor="summary">
            Mô tả ngắn
          </label>
          <textarea
            className={fieldClassName}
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
            <p className="text-sm text-red-700" id="summary-error">
              {state.fieldErrors.summary}
            </p>
          )}
        </div>

        <div className="space-y-2 sm:col-span-2">
          <label className="block text-sm font-medium" htmlFor="description">
            Mô tả chi tiết
          </label>
          <textarea
            className={fieldClassName}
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
            <p className="text-sm text-red-700" id="description-error">
              {state.fieldErrors.description}
            </p>
          )}
        </div>

        <div className="space-y-2 sm:col-span-2">
          <label className="block text-sm font-medium" htmlFor="image">
            Ảnh sản phẩm
          </label>
          <input
            className={fieldClassName}
            id="image"
            name="image"
            type="text"
            maxLength={500}
            placeholder="/images/products/ten-anh.jpg"
            defaultValue={state.values?.image ?? product?.image ?? ""}
            aria-invalid={state.fieldErrors?.image ? true : undefined}
            aria-describedby={
              state.fieldErrors?.image ? "image-help image-error" : "image-help"
            }
          />
          <p className="text-xs leading-5 text-neutral-500" id="image-help">
            Dùng đường dẫn ảnh trong dự án hoặc URL ảnh thuộc Supabase Storage.
          </p>
          {state.fieldErrors?.image && (
            <p className="text-sm text-red-700" id="image-error">
              {state.fieldErrors.image}
            </p>
          )}
        </div>

        <div className="space-y-2 sm:col-span-2">
          <label className="block text-sm font-medium" htmlFor="imageAlt">
            Mô tả ảnh
          </label>
          <input
            className={fieldClassName}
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
            <p className="text-sm text-red-700" id="image-alt-error">
              {state.fieldErrors.imageAlt}
            </p>
          )}
        </div>

        <div className="space-y-2 sm:col-span-2">
          <label className="block text-sm font-medium" htmlFor="features">
            Đặc điểm sản phẩm
          </label>
          <textarea
            className={fieldClassName}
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
          <p className="text-xs text-neutral-500" id="features-help">
            Mỗi đặc điểm nhập trên một dòng.
          </p>
          {state.fieldErrors?.features && (
            <p className="text-sm text-red-700" id="features-error">
              {state.fieldErrors.features}
            </p>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-neutral-200 bg-white p-4">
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
            <span className="block text-sm font-medium">Mở bán công khai</span>
            <span className="mt-1 block text-xs leading-5 text-neutral-500">
              Sản phẩm chưa mở bán chỉ hiển thị trong trang quản trị.
            </span>
          </span>
        </label>
      </div>

      {product && (
        <p className="text-xs text-neutral-500">
          Mã URL: <span className="font-mono">{product.slug}</span> (giữ nguyên
          để không làm hỏng liên kết sản phẩm cũ)
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 border-t border-neutral-200 pt-5">
        <button
          type="submit"
          disabled={pending || categories.length === 0}
          className="rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 disabled:opacity-60"
        >
          {pending ? "Đang lưu…" : editing ? "Lưu thay đổi" : "Tạo sản phẩm"}
        </button>
        <Link
          className="rounded-lg px-4 py-2.5 text-sm font-medium text-neutral-600 hover:bg-neutral-100"
          href={product ? `/admin/san-pham/${product.id}` : "/admin/san-pham"}
        >
          Hủy
        </Link>
      </div>
    </form>
  );
}
