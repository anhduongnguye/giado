"use client";

import * as Popover from "@radix-ui/react-popover";
import {
  IconChevronDown,
  IconExternalLink,
  IconEye,
  IconEyeOff,
  IconPencil,
  IconSearch,
} from "@tabler/icons-react";
import Link from "next/link";
import { useState } from "react";
import { Pagination } from "@/components/admin/pagination";
import { setProductCategoryStatusAction } from "@/features/admin-product-categories/product-category-status.action";
import { CategoryThumbnail } from "@/features/products/components/category-thumbnail";
import type { ProductCategory } from "@/features/products/product.types";
import type { CategoryProductStats } from "@/server/admin/admin-product-categories.service";

export function CategoryStatusAction({
  category,
  inMenu = false,
}: {
  category: ProductCategory;
  inMenu?: boolean;
}) {
  const next = category.isActive ? "false" : "true";
  return (
    <form action={setProductCategoryStatusAction}>
      <input name="categorySlug" type="hidden" value={category.slug} />
      <input name="isActive" type="hidden" value={next} />
      <button
        type="submit"
        className={`btn ${inMenu ? "dropdown-item" : "btn-outline-secondary"}`}
        title={category.isActive ? "Ẩn danh mục" : "Hiển thị danh mục"}
      >
        {category.isActive ? (
          <IconEyeOff className="icon" aria-hidden="true" />
        ) : (
          <IconEye className="icon" aria-hidden="true" />
        )}
        {category.isActive ? "Ẩn" : "Hiển thị"}
        {inMenu && " danh mục"}
      </button>
    </form>
  );
}

function CategoryActions({ category }: { category: ProductCategory }) {
  return (
    <Popover.Root>
      <Popover.Trigger
        className="btn btn-sm"
        aria-label={`Thao tác với ${category.name}`}
      >
        Thao tác <IconChevronDown size={16} aria-hidden="true" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className="category-actions"
          align="end"
          sideOffset={4}
          collisionPadding={8}
          aria-label={category.name}
        >
          <div className="dropdown-menu show">
            <Link
              className="dropdown-item"
              href={`/admin/danh-muc/${category.slug}/sua`}
            >
              <IconPencil size={17} aria-hidden="true" /> Chỉnh sửa
            </Link>
            <CategoryStatusAction category={category} inMenu />
            {category.isActive && (
              <Popover.Close asChild>
                <Link
                  className="dropdown-item"
                  href={`/san-pham?danh-muc=${category.slug}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <IconExternalLink size={17} aria-hidden="true" /> Xem trên cửa
                  hàng
                </Link>
              </Popover.Close>
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function searchText(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/g, "d");
}

export function CategoryTable({
  categories,
  stats,
}: {
  categories: ProductCategory[];
  stats: Map<string, CategoryProductStats>;
}) {
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);
  const [descending, setDescending] = useState(false);

  const term = searchText(query.trim());
  const rows = categories.filter(
    ({ name, slug }) => searchText(name).includes(term) || slug.includes(term),
  );
  // The repository already returns priority, then name, in ascending order.
  if (descending) rows.sort((a, b) => b.priority - a.priority);
  const pages = Math.max(1, Math.ceil(rows.length / limit));
  const current = Math.min(page, pages);
  const start = (current - 1) * limit;

  return (
    <>
      <div className="card-body flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2">
          Hiển thị
          <select
            className="form-select form-select-sm"
            value={limit}
            onChange={(event) => {
              setLimit(Number(event.target.value));
              setPage(1);
            }}
          >
            {[10, 20, 50].map((size) => (
              <option key={size}>{size}</option>
            ))}
          </select>
          dòng
        </label>
        <label className="category-search">
          <IconSearch size={17} aria-hidden="true" />
          <input
            type="search"
            className="form-control form-control-sm"
            aria-label="Tìm theo tên hoặc slug"
            placeholder="Tìm theo tên hoặc slug"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
          />
        </label>
      </div>
      <div className="table-responsive">
        <table
          className="table table-vcenter table-hover card-table"
          aria-label="Danh mục sản phẩm"
        >
          <thead>
            <tr>
              <th scope="col" className="numeric">
                STT
              </th>
              <th scope="col">Ảnh</th>
              <th scope="col">Tên danh mục</th>
              <th scope="col">Slug</th>
              <th
                scope="col"
                className="numeric"
                aria-sort={descending ? "descending" : "ascending"}
              >
                <button
                  type="button"
                  className={`table-sort ${descending ? "desc" : "asc"}`}
                  onClick={() => {
                    setDescending(!descending);
                    setPage(1);
                  }}
                >
                  Ưu tiên
                </button>
              </th>
              <th scope="col" className="numeric">
                Tổng SP
              </th>
              <th scope="col" className="numeric">
                Đang bán
              </th>
              <th scope="col">Trạng thái</th>
              <th scope="col">
                <span className="sr-only">Thao tác</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(start, start + limit).map((category, index) => {
              const count = stats.get(category.slug);
              return (
                <tr key={category.slug}>
                  <td className="numeric">{start + index + 1}</td>
                  <td>
                    <CategoryThumbnail
                      category={category}
                      className="category-thumb"
                    />
                  </td>
                  <td>
                    <Link href={`/admin/danh-muc/${category.slug}`}>
                      {category.name}
                    </Link>
                  </td>
                  <td>
                    <span className="category-slug" title={category.slug}>
                      {category.slug}
                    </span>
                  </td>
                  <td className="numeric">{category.priority}</td>
                  <td className="numeric">{count?.total ?? 0}</td>
                  <td className="numeric">{count?.active ?? 0}</td>
                  <td className="whitespace-nowrap">
                    <span
                      className={`status-dot ${category.isActive ? "is-active" : "is-hidden"}`}
                    />
                    {category.isActive ? "Hiển thị" : "Đang ẩn"}
                  </td>
                  <td>
                    <CategoryActions category={category} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!rows.length && (
        <div className="empty">Không tìm thấy danh mục phù hợp.</div>
      )}
      <div className="card-footer flex justify-end">
        <Pagination
          current={current}
          pages={pages}
          onChange={setPage}
          label="Phân trang danh mục"
        />
      </div>
    </>
  );
}
