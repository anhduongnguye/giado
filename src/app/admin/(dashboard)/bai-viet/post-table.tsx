"use client";
import {
  IconArticle,
  IconExternalLink,
  IconPencil,
  IconSearch,
} from "@tabler/icons-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Pagination } from "@/components/admin/pagination";
import { adminDate, Visibility } from "@/components/admin/workspace";
import type { PostRow } from "@/features/blog/blog.types";

type Summary = Pick<
  PostRow,
  | "id"
  | "title"
  | "slug"
  | "category"
  | "thumbnail"
  | "is_active"
  | "created_at"
>;
function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/g, "d");
}
const limit = 10;
export function PostTable({ posts }: { posts: Summary[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const term = normalize(query.trim());
  const categories = Array.from(new Set(posts.map((p) => p.category))).sort(
    (a, b) => a.localeCompare(b, "vi"),
  );
  const matches = posts.filter(
    (post) =>
      (!category || post.category === category) &&
      normalize(`${post.title} ${post.slug}`).includes(term),
  );
  const published = matches.filter((p) => p.is_active).length;
  const rows =
    status === "all"
      ? matches
      : matches.filter((post) => post.is_active === (status === "public"));
  const pages = Math.max(1, Math.ceil(rows.length / limit));
  const current = Math.min(page, pages);
  const start = (current - 1) * limit;
  return (
    <div className="card post-list">
      <div className="card-header">
        <div className="actions post-filters">
          {[
            ["all", "Tất cả", matches.length],
            ["public", "Công khai", published],
            ["draft", "Bản nháp", matches.length - published],
          ].map(([key, label, count]) => (
            <button
              className="btn"
              key={key}
              type="button"
              aria-pressed={status === key}
              onClick={() => {
                setStatus(String(key));
                setPage(1);
              }}
            >
              {label}
              <span>{count}</span>
            </button>
          ))}
        </div>
        <div className="actions post-tools">
          <select
            aria-label="Lọc chuyên mục"
            className="form-select"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Tất cả chuyên mục</option>
            {categories.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
          <label className="search">
            <IconSearch size={17} />
            <input
              type="search"
              className="form-control"
              aria-label="Tìm theo tiêu đề hoặc slug"
              placeholder="Tìm bài viết…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
            />
          </label>
        </div>
      </div>
      <div className="table-responsive">
        <table
          className="table table-vcenter table-hover card-table"
          aria-label="Danh sách bài viết"
        >
          <thead>
            <tr>
              <th scope="col">STT</th>
              <th scope="col">Ảnh</th>
              <th scope="col">Tiêu đề</th>
              <th scope="col">Chuyên mục</th>
              <th scope="col">Ngày tạo</th>
              <th scope="col">Trạng thái</th>
              <th scope="col">
                <span className="sr-only">Thao tác</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(start, start + limit).map((post, index) => {
              const href = `/admin/bai-viet/${post.id}`;
              return (
                <tr key={post.id}>
                  <td className="muted">{start + index + 1}</td>
                  <td>
                    <span className="cover">
                      {post.thumbnail ? (
                        <Image src={post.thumbnail} alt="" fill unoptimized />
                      ) : (
                        <IconArticle size={21} />
                      )}
                    </span>
                  </td>
                  <td>
                    <Link href={href}>{post.title}</Link>
                  </td>
                  <td>{post.category}</td>
                  <td className="muted">{adminDate(post.created_at)}</td>
                  <td>
                    <Visibility active={post.is_active}>
                      {post.is_active ? "Công khai" : "Bản nháp"}
                    </Visibility>
                  </td>
                  <td>
                    <div className="actions">
                      {post.is_active && (
                        <Link
                          className="btn btn-icon"
                          title="Xem trên cửa hàng"
                          href={`/bai-viet/${post.slug}`}
                          aria-label={`Xem bài ${post.title}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <IconExternalLink size={17} />
                        </Link>
                      )}
                      <Link
                        href={href}
                        className="btn btn-icon"
                        title="Chỉnh sửa"
                        aria-label={`Chỉnh sửa ${post.title}`}
                      >
                        <IconPencil size={17} />
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!rows.length && (
        <div className="empty">
          <p>Không tìm thấy bài viết phù hợp.</p>
          <button
            className="btn"
            type="button"
            onClick={() => {
              setCategory("");
              setQuery("");
              setStatus("all");
              setPage(1);
            }}
          >
            Xóa bộ lọc
          </button>
        </div>
      )}
      <div className="card-footer">
        <Pagination
          pages={pages}
          current={current}
          onChange={setPage}
          label="Phân trang bài viết"
        />
      </div>
    </div>
  );
}
