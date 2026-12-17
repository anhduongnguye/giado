"use client";
import { IconPackage, IconPencil, IconStarFilled } from "@tabler/icons-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ListCard,
  searchKey,
  useListControls,
} from "@/components/admin/list-controls";
import {
  productLabels,
  type productSummary,
} from "@/features/admin-products/product-summary";

type Row = ReturnType<typeof productSummary>;
export function ProductTable({
  products,
  categories,
}: {
  products: Row[];
  categories: { name: string; slug: string }[];
}) {
  const controls = useListControls();
  const [category, setCategory] = useState("");
  const names = new Map(categories.map((c) => [c.slug, c.name]));
  const term = searchKey(controls.query);
  const matches = products.filter(
    (p) =>
      (!category || p.category === category) &&
      (!term ||
        searchKey([p.name, p.slug, p.brand, ...p.skus].join(" ")).includes(
          term,
        )),
  );
  const filters = Object.entries({ all: "Tất cả", ...productLabels })
    .map(([key, label]) => ({
      key,
      label,
      count:
        key === "all"
          ? matches.length
          : matches.filter((p) => p.status === key).length,
    }))
    .filter(
      (f) => f.key !== "inactive" || f.count > 0 || controls.filter === f.key,
    );
  const rows = matches.filter(
    (p) => controls.filter === "all" || p.status === controls.filter,
  );
  return (
    <ListCard
      label="sản phẩm"
      placeholder="Tìm tên, SKU, thương hiệu"
      controls={controls}
      rows={rows}
      filters={filters}
      reset={() => setCategory("")}
      tools={
        <select
          className="form-select"
          aria-label="Danh mục"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            controls.setPage(1);
          }}
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      }
    >
      {(items, start) => (
        <table className="table table-vcenter table-hover card-table products-table">
          <thead>
            <tr>
              {[
                "STT",
                "Ảnh",
                "Sản phẩm",
                "Danh mục",
                "Giá bán",
                "Tồn kho",
                "Trạng thái",
                "Sửa",
              ].map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((p, i) => (
              <tr key={p.id}>
                <td className="serial muted">{start + i + 1}</td>
                <td className="photo">
                  <span className="cover">
                    {p.image ? (
                      <Image src={p.image} fill unoptimized alt="" />
                    ) : (
                      <IconPackage size={22} />
                    )}
                  </span>
                </td>
                <td className="record">
                  <Link href={`/admin/san-pham/${p.id}`}>
                    {p.featured && (
                      <IconStarFilled
                        size={14}
                        aria-label="Nổi bật"
                        className="featured"
                      />
                    )}
                    {p.name}
                  </Link>
                  <p className="muted">
                    {p.skus.length === 1
                      ? p.skus[0]
                      : `${p.skus.length} phiên bản`}
                  </p>
                </td>
                <td className="group-name">
                  {names.get(p.category) ?? p.category}
                </td>
                <td className="money">{p.price}</td>
                <td className="stock">
                  <span>Tồn kho </span>
                  {p.stock}
                </td>
                <td className="state">
                  <span className="status" data-tone={p.status}>
                    <span className="status-dot" />
                    {productLabels[p.status]}
                  </span>
                </td>
                <td className="open">
                  <Link
                    className="btn btn-icon"
                    href={`/admin/san-pham/${p.id}/sua`}
                    title="Chỉnh sửa"
                    aria-label={`Chỉnh sửa ${p.name}`}
                  >
                    <IconPencil size={17} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </ListCard>
  );
}
