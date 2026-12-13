export type ProductCategorySlug = string;

const categorySlugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isProductCategorySlug(
  value: unknown,
): value is ProductCategorySlug {
  return (
    typeof value === "string" &&
    value.length <= 120 &&
    categorySlugPattern.test(value)
  );
}

export function slugifyProductCategory(name: string) {
  return name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120)
    .replace(/-+$/g, "");
}
