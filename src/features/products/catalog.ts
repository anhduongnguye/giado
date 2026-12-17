import type { JSONContent } from "@tiptap/core";
export type OptionGroup = {
  name: string;
  values: { name: string; color?: string }[];
};
export type Choices = Record<string, string>;
export type Variant = {
  id: string;
  sku: string;
  options: Choices;
  price: number;
  compare_at_price: number | null;
  stock: number | null;
  weight: number | null;
  image: string | null;
  is_active: boolean;
};
export type AdminVariant = Variant & { cost_price: number | null };
export type GalleryImage = {
  image: string;
  alt: string;
  variant_id: string | null;
};
export type Catalog = {
  brand: string;
  priority: number;
  warranty: number;
  is_featured: boolean;
  specifications: { name: string; value: string }[];
  content: JSONContent | null;
  variants: Variant[];
  options: OptionGroup[];
  gallery: GalleryImage[];
};
export function variantLabel(options: Choices) {
  return Object.values(options).join(" · ");
}
export function combinationKey(options: Choices) {
  return JSON.stringify(
    Object.entries(options).sort(([a], [b]) => a.localeCompare(b)),
  );
}
export function combinations(groups: OptionGroup[]) {
  let rows: Choices[] = [{}];
  for (const group of groups) {
    if (
      !group.name ||
      !group.values.length ||
      rows.length * group.values.length > 200
    )
      return [];
    rows = rows.flatMap((row) =>
      group.values.map((value) => ({ ...row, [group.name]: value.name })),
    );
  }
  return rows;
}
export function available(v: Variant) {
  return v.is_active && v.price > 0 && v.stock !== 0;
}
export function cartKey(slug: string, variantId?: string | null) {
  return variantId ? `${slug}:${variantId}` : slug;
}
