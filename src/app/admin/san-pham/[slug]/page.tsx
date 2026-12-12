import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { formatPrice } from "@/features/products/format-price";
import { getAdminDemoProducts } from "@/server/admin/admin-products.service";

export const metadata: Metadata = { title: "Chi tiết sản phẩm | Quản trị" };

async function AdminProduct({
  params,
}: Pick<PageProps<"/admin/san-pham/[slug]">, "params">) {
  const products = await getAdminDemoProducts();
  if (!products) redirect("/admin/dang-nhap");

  const { slug } = await params;
  const product = products.find((item) => item.slug === slug);
  if (!product) notFound();

  return (
    <div className="grid items-start gap-6 md:grid-cols-[20rem_minmax(0,1fr)]">
      <div className="relative aspect-4/3 overflow-hidden rounded-xl bg-stone-100">
        <Image
          src={product.image}
          alt={product.imageAlt}
          className="object-cover"
          fill
          sizes="(min-width: 768px) 320px, 90vw"
        />
      </div>
      <div className="space-y-4">
        <h1 className="text-3xl font-semibold">{product.name}</h1>
        <p className="text-xl font-semibold">{formatPrice(product.price)}</p>
        <p className="text-neutral-700">{product.description}</p>
        <ul className="list-disc space-y-1 pl-5 text-sm text-neutral-700">
          {product.features.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function AdminProductPage({
  params,
}: PageProps<"/admin/san-pham/[slug]">) {
  return (
    <main className="mx-auto max-w-5xl space-y-6 px-6 py-12">
      <Link
        href="/admin/san-pham"
        className="text-sm font-medium text-blue-700 hover:underline"
      >
        Về danh sách sản phẩm
      </Link>
      <Suspense fallback={<p role="status">Đang tải chi tiết sản phẩm…</p>}>
        <AdminProduct params={params} />
      </Suspense>
    </main>
  );
}
