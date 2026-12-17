"use client";
import { IconSearch, IconSearchOff } from "@tabler/icons-react";
import { type ReactNode, useState } from "react";
import { Pagination } from "./pagination";
import "./commerce.scss";

export function searchKey(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/g, "d")
    .trim();
}
export function useListControls() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  return {
    query,
    filter,
    page,
    limit,
    setPage,
    search: (text: string) => {
      setQuery(text);
      setPage(1);
    },
    select: (key: string) => {
      setFilter(key);
      setPage(1);
    },
    resize: (n: number) => {
      setLimit(n);
      setPage(1);
    },
  };
}
export function ListCard<T>({
  label,
  placeholder,
  controls,
  filters,
  rows,
  tools,
  reset,
  children,
}: {
  label: string;
  placeholder: string;
  controls: ReturnType<typeof useListControls>;
  filters: { key: string; label: string; count: number }[];
  rows: T[];
  tools?: ReactNode;
  reset?: () => void;
  children: (items: T[], start: number) => ReactNode;
}) {
  const { limit, page, query, filter, select, search, resize, setPage } =
    controls;
  const pages = Math.max(1, Math.ceil(rows.length / limit));
  const current = Math.min(page, pages),
    start = (current - 1) * limit;
  return (
    <section className="card data-list" aria-label={label}>
      <div className="card-header">
        <div className="list-filters">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              className="btn"
              aria-pressed={filter === f.key}
              onClick={() => select(f.key)}
            >
              {f.label}
              <span>{f.count}</span>
            </button>
          ))}
        </div>
        <div className="list-tools">
          {tools}
          <label className="search">
            <IconSearch size={17} />
            <input
              type="search"
              className="form-control"
              placeholder={placeholder}
              aria-label={placeholder}
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
        </div>
      </div>
      {rows.length ? (
        <div className="table-responsive">
          {children(rows.slice(start, start + limit), start)}
        </div>
      ) : (
        <div className="empty">
          <IconSearchOff size={30} />
          Không có kết quả phù hợp.
          <button
            className="btn"
            type="button"
            onClick={() => {
              search("");
              select("all");
              reset?.();
            }}
          >
            Xóa bộ lọc
          </button>
        </div>
      )}
      <div className="card-footer">
        <label className="inline-icon muted">
          <select
            className="form-select"
            aria-label="Số dòng mỗi trang"
            value={limit}
            onChange={(e) => resize(Number(e.target.value))}
          >
            {[10, 20, 50].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
          dòng / trang
        </label>
        <Pagination
          label={`Phân trang ${label}`}
          current={current}
          pages={pages}
          onChange={setPage}
        />
      </div>
    </section>
  );
}
