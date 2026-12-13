import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { formatPrice } from "@/features/products/format-price";
import { getAdminProductCategories } from "@/server/admin/admin-product-categories.service";
import { setProductStatusAction } from "@/features/admin-products/product-status.action";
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
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-semibold">{product.name}</h1>
          <span
            className={
              product.isActive
                ? "rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800"
                : "rounded-full bg-neutral-200 px-3 py-1 text-xs font-semibold text-neutral-700"
            }
          >
            {product.isActive ? "Đang mở bán" : "Đang ẩn"}
          </span>
        </div>
        {product.summary && (
          <p className="text-neutral-600">{product.summary}</p>
        )}
        <p className="text-xl font-semibold">
          {product.price > 0 ? formatPrice(product.price) : "Chưa có giá"}
        </p>
        <p className="whitespace-pre-line text-neutral-700">
          {product.description || "Chưa có mô tả."}
        </p>
        {product.features.length > 0 && (
          <ul className="list-disc space-y-1 pl-5 text-sm text-neutral-700">
            {product.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        )}
        <dl className="grid gap-2 border-t border-neutral-200 pt-4 text-sm">
          <div className="flex gap-2">
            <dt className="w-32 text-neutral-500">Danh mục</dt>
            <dd>{categoryName}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="w-32 text-neutral-500">Mã sản phẩm</dt>
            <dd className="font-mono text-xs">{product.id}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="w-32 text-neutral-500">Đường dẫn</dt>
            <dd>{product.slug}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="w-32 text-neutral-500">Ảnh thay thế</dt>
            <dd>{product.imageAlt || "Chưa có"}</dd>
          </div>
        </dl>
        <div className="flex flex-wrap gap-3 border-t border-neutral-200 pt-4">
          <Link
            className="rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800"
            href={`/admin/san-pham/${product.id}/sua`}
          >
            Chỉnh sửa
          </Link>
          <form action={setProductStatusAction}>
            <input name="productId" type="hidden" value={product.id} />
            <input
              name="isActive"
              type="hidden"
              value={product.isActive ? "false" : "true"}
            />
            <button
              className="rounded-lg border border-neutral-300 px-4 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
              type="submit"
            >
              {product.isActive ? "Ngừng bán" : "Mở bán lại"}
            </button>
          </form>
        </div>
        <p className="text-xs leading-5 text-neutral-500">
          Ngừng bán sẽ ẩn sản phẩm khỏi trang công khai và giữ nguyên sản phẩm
          trong đơn hàng cũ. Bạn có thể mở bán lại bất cứ lúc nào.
        </p>
      </div>
    </div>
  );
}

export default function AdminProductPage({
  params,
}: PageProps<"/admin/san-pham/[id]">) {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        href="/admin/san-pham"
        className="text-sm font-medium text-blue-700 hover:underline"
      >
        Về danh sách sản phẩm
      </Link>
      <Suspense fallback={<p role="status">Đang tải chi tiết sản phẩm…</p>}>
        <AdminProduct params={params} />
      </Suspense>
    </div>
  );
}
