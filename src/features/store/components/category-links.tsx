import { connection } from "next/server";
import { listActiveProductCategories } from "@/server/products/product-categories.repository";

export async function CategoryLinks({ limit }: { limit?: number }) {
  await connection();
  const categories = await listActiveProductCategories().catch(() => []);
  const items = limit ? categories.slice(0, limit) : categories;
  if (!items.length) return null;

  return (
    <>
      {items.map((category) => (
        <li key={category.slug}>
          <a href={`/san-pham?danh-muc=${category.slug}`}>{category.name}</a>
        </li>
      ))}
    </>
  );
}
