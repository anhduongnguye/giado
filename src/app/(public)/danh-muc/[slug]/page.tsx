import { notFound, permanentRedirect } from "next/navigation";
import { isProductCategorySlug } from "@/features/products/product-categories";
import { findProductCategoryBySlug } from "@/server/products/product-categories.repository";

export default async function LegacyCategoryRedirect({
  params,
  searchParams,
}: PageProps<"/danh-muc/[slug]">) {
  const [{ slug }, search] = await Promise.all([params, searchParams]);
  if (!isProductCategorySlug(slug)) notFound();
  const category = await findProductCategoryBySlug(slug);
  if (!category?.isActive) notFound();

  const rawPage = Array.isArray(search.page) ? search.page[0] : search.page;
  const parsedPage = rawPage ? Number(rawPage) : 1;
  const page =
    Number.isSafeInteger(parsedPage) && parsedPage > 1 ? parsedPage : 1;
  const query = new URLSearchParams({ "danh-muc": category.slug });
  if (page > 1) query.set("page", String(page));

  permanentRedirect(`/san-pham?${query.toString()}`);
}
