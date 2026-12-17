import { formatPrice } from "@/features/products/format-price";
import type { AdminProduct } from "@/features/products/product.types";

export function productSummary(product: AdminProduct) {
  const enabled = product.variants.filter((v) => v.is_active);
  const priced = enabled.filter((v) => v.price > 0);
  const low = Math.min(...priced.map((v) => v.price)),
    high = Math.max(...priced.map((v) => v.price));
  const tracked = enabled.filter((v) => v.stock !== null);
  const units = tracked.reduce((sum, v) => sum + (v.stock ?? 0), 0);
  const stock =
    tracked.length === 0
      ? "Chưa theo dõi"
      : tracked.length !== enabled.length
        ? `${units} đã ghi nhận`
        : String(units);
  const status: keyof typeof productLabels = !product.isActive
    ? "hidden"
    : !priced.length
      ? "inactive"
      : priced.every((v) => v.stock === 0)
        ? "sold"
        : "selling";
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    brand: product.brand,
    category: product.category,
    image: product.image,
    featured: product.is_featured,
    skus: product.variants.map((v) => v.sku),
    status,
    stock,
    price: !priced.length
      ? "Chưa có giá"
      : low === high
        ? formatPrice(low)
        : `${formatPrice(low)} – ${formatPrice(high)}`,
  };
}
export const productLabels = {
  selling: "Đang bán",
  sold: "Hết hàng",
  hidden: "Đang ẩn",
  inactive: "Chưa có giá bán",
};
