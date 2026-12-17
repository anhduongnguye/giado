import { redirect } from "next/navigation";
import { cartKey } from "@/features/products/catalog";
import { findActiveProduct } from "@/server/products/products.repository";

export default async function LegacyCheckoutPage({
  params,
}: PageProps<"/thanh-toan/[slug]">) {
  const { slug } = await params;
  const product = await findActiveProduct(slug);
  if (product?.options.length)
    redirect(`/san-pham/${encodeURIComponent(slug)}`);
  redirect(
    `/dat-hang?mua-ngay=${encodeURIComponent(cartKey(slug, product?.variants[0]?.id))}`,
  );
}
