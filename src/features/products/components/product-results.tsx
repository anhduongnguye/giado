import Link from "next/link";
import { ProductGrid } from "@/features/products/components/product-grid";
import type { Product } from "@/features/products/product.types";

const PRODUCTS_PER_PAGE = 12;

function pageHref(baseHref: string, page: number) {
  const [pathname, search] = baseHref.split("?", 2);
  const params = new URLSearchParams(search);
  if (page > 1) params.set("page", String(page));
  else params.delete("page");
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

export function ProductResults({
  products,
  total,
  page,
  baseHref,
}: {
  products: readonly Product[];
  total: number;
  page: number;
  baseHref: string;
}) {
  const totalPages = Math.max(1, Math.ceil(total / PRODUCTS_PER_PAGE));
  const firstProduct = total === 0 ? 0 : (page - 1) * PRODUCTS_PER_PAGE + 1;
  const lastProduct = Math.min(page * PRODUCTS_PER_PAGE, total);

  return (
    <div className="space-y-7">
      <p className="text-sm text-stone-500" aria-live="polite">
        Hiển thị {firstProduct}–{lastProduct} trong {total} sản phẩm
      </p>
      <ProductGrid products={products} />
      {totalPages > 1 && (
        <nav
          aria-label="Phân trang sản phẩm"
          className="flex flex-col items-center justify-between gap-4 border-t border-stone-200 pt-7 sm:flex-row"
        >
          <p className="text-sm text-stone-500">
            Trang {page} / {totalPages}
          </p>
          <div className="flex items-center gap-2">
            {page > 1 ? (
              <Link
                className="rounded-full border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 transition hover:border-[#29372f] hover:text-[#29372f]"
                href={pageHref(baseHref, page - 1)}
              >
                ← Trước
              </Link>
            ) : (
              <span
                aria-disabled="true"
                className="rounded-full border border-stone-100 px-4 py-2.5 text-sm font-medium text-stone-300"
              >
                ← Trước
              </span>
            )}
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (itemPage) => (
                  <Link
                    key={itemPage}
                    aria-current={itemPage === page ? "page" : undefined}
                    className={
                      itemPage === page
                        ? "flex size-10 items-center justify-center rounded-full bg-[#29372f] text-sm font-semibold text-white"
                        : "flex size-10 items-center justify-center rounded-full text-sm font-medium text-stone-600 transition hover:bg-white hover:text-[#29372f]"
                    }
                    href={pageHref(baseHref, itemPage)}
                  >
                    {itemPage}
                  </Link>
                ),
              )}
            </div>
            {page < totalPages ? (
              <Link
                className="rounded-full border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 transition hover:border-[#29372f] hover:text-[#29372f]"
                href={pageHref(baseHref, page + 1)}
              >
                Sau →
              </Link>
            ) : (
              <span
                aria-disabled="true"
                className="rounded-full border border-stone-100 px-4 py-2.5 text-sm font-medium text-stone-300"
              >
                Sau →
              </span>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}
