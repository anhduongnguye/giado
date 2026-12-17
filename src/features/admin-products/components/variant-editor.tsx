"use client";
import Image from "next/image";
import { useState } from "react";
import {
  type AdminVariant,
  combinationKey,
  combinations,
  type OptionGroup,
  variantLabel,
} from "@/features/products/catalog";
import { slugifyProductCategory } from "@/features/products/product-categories";

export function newVariant(id: string): AdminVariant {
  return {
    id,
    options: {},
    sku: "",
    price: 0,
    stock: null,
    weight: null,
    cost_price: null,
    compare_at_price: null,
    image: null,
    is_active: true,
  };
}
export function generateSKU(name: string, v: AdminVariant) {
  const code = slugifyProductCategory(name).slice(0, 22) || "sp";
  const tag = slugifyProductCategory(variantLabel(v.options)).slice(0, 26);
  return [code, tag, v.id.slice(0, 6)].filter(Boolean).join("-").toUpperCase();
}
const palette: Record<string, string> = {
  đen: "#171717",
  trắng: "#ffffff",
  vàng: "#facc15",
  đỏ: "#dc2626",
  "xanh dương": "#2563eb",
  "xanh lá": "#16a34a",
  bạc: "#c0c0c0",
  xám: "#737373",
  hồng: "#f9a8d4",
  tím: "#9333ea",
  cam: "#ea580c",
  nâu: "#854d0e",
};
const columns = [
  ["price", "Giá bán"],
  ["compare_at_price", "Giá gốc"],
  ["cost_price", "Giá nhập"],
  ["stock", "Tồn kho"],
  ["weight", "Khối lượng (g)"],
] as const;
const field = "form-control";
const button = "btn";
export function VariantEditor({
  groups,
  rows,
  name,
  onGroups,
  onRows,
  upload,
}: {
  groups: OptionGroup[];
  rows: AdminVariant[];
  name: string;
  onGroups: (g: OptionGroup[]) => void;
  onRows: (rows: AdminVariant[]) => void;
  upload: (file: File) => Promise<string | null>;
}) {
  const [groupName, setGroupName] = useState("");
  const [values, setValues] = useState("");
  const [warning, warn] = useState("");
  const [bulk, setBulk] = useState<Record<string, string>>({});
  function change(next: OptionGroup[]) {
    const combos = combinations(next);
    if (!combos.length) {
      warn("Tối đa 200 tổ hợp. Hãy giảm số lựa chọn.");
      return;
    }
    const variants = combos.map((options) => {
      const match = rows.find(
        (v) => combinationKey(v.options) === combinationKey(options),
      );
      if (match) return match;
      const base = rows.find((v) =>
        Object.entries(v.options).every(([k, v]) => options[k] === v),
      );
      const v = {
        ...newVariant(crypto.randomUUID()),
        options,
        price: base?.price ?? 0,
        cost_price: base?.cost_price ?? null,
        compare_at_price: base?.compare_at_price ?? null,
        weight: base?.weight ?? null,
      };
      return { ...v, sku: generateSKU(name, v) };
    });
    if (
      rows.some(
        (v) =>
          !variants.includes(v) &&
          (v.stock !== null || v.image || Object.keys(v.options).length),
      ) &&
      !window.confirm(
        "Các tổ hợp không còn phù hợp sẽ bị gỡ khi lưu. Số tồn và ảnh riêng sẽ không tự chuyển sang tổ hợp mới. Tiếp tục?",
      )
    )
      return;
    onGroups(next);
    onRows(variants);
    warn("");
    setGroupName("");
    setValues("");
  }
  function add() {
    const key = groupName.trim();
    const names = values
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);
    const previous = groups.find(
      (g) => g.name.toLowerCase() === key.toLowerCase(),
    );
    if (
      !key ||
      !names.length ||
      names.some((x) => x.length > 60) ||
      ["__proto__", "constructor", "prototype"].includes(key)
    ) {
      warn("Nhập tên phân loại và các giá trị cách nhau bằng dấu phẩy.");
      return;
    }
    if (!previous && groups.length >= 6) {
      warn("Tối đa 6 nhóm phân loại.");
      return;
    }
    const choices = [
      ...(previous?.values ?? []),
      ...names.map((value) => {
        const shade = value.toLowerCase();
        return /^(màu|màu sắc|color)$/i.test(key) &&
          Object.hasOwn(palette, shade)
          ? { name: value, color: palette[shade] }
          : { name: value };
      }),
    ];
    if (
      new Set(choices.map((c) => c.name.toLowerCase())).size !== choices.length
    ) {
      warn("Giá trị đã tồn tại.");
      return;
    }
    change(
      previous
        ? groups.map((g) => (g === previous ? { ...g, values: choices } : g))
        : [...groups, { name: key, values: choices }],
    );
  }
  function patch(id: string, delta: Partial<AdminVariant>) {
    onRows(rows.map((v) => (v.id === id ? { ...v, ...delta } : v)));
  }
  return (
    <section className="card card-body stack variant-editor">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="card-title">Phân loại và giá bán</h2>
        <span className="status">{rows.length} phiên bản</span>
      </div>
      <p className="text-sm text-neutral-600">
        Không cần phân loại nếu chỉ có một phiên bản. Thêm màu sắc, kích thước
        hoặc dòng sản phẩm để tự tạo các tổ hợp.
      </p>
      {groups.map((g) => (
        <div key={g.name} className="space-y-3 rounded-xl bg-neutral-50 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <strong className="mr-auto text-sm">{g.name}</strong>
            <button
              type="button"
              className="text-sm text-blue-700"
              onClick={() => {
                setGroupName(g.name);
                setValues("");
              }}
            >
              Thêm giá trị
            </button>
            <button
              type="button"
              className="text-sm text-red-700"
              onClick={() => change(groups.filter((o) => o !== g))}
            >
              Gỡ nhóm
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {g.values.map((value) => (
              <span
                key={value.name}
                className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-sm"
              >
                {(/màu|mau|color/i.test(g.name) || value.color) && (
                  <input
                    type="color"
                    value={value.color ?? "#dddddd"}
                    title="Chọn màu hiển thị"
                    aria-label={`Mã màu ${value.name}`}
                    className="size-6 cursor-pointer"
                    onChange={(e) =>
                      onGroups(
                        groups.map((o) =>
                          o === g
                            ? {
                                ...o,
                                values: o.values.map((c) =>
                                  c === value
                                    ? { ...c, color: e.target.value }
                                    : c,
                                ),
                              }
                            : o,
                        ),
                      )
                    }
                  />
                )}
                {value.name}
                <button
                  type="button"
                  aria-label={`Gỡ ${value.name}`}
                  onClick={() =>
                    change(
                      g.values.length === 1
                        ? groups.filter((o) => o !== g)
                        : groups.map((o) =>
                            o === g
                              ? {
                                  ...o,
                                  values: o.values.filter((c) => c !== value),
                                }
                              : o,
                          ),
                    )
                  }
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      ))}
      <div className="variant-create">
        <input
          className={field}
          value={groupName}
          onChange={(e) => setGroupName(e.target.value)}
          maxLength={50}
          aria-label="Tên phân loại"
          placeholder="Tên nhóm, ví dụ Màu sắc"
        />
        <input
          className={field}
          value={values}
          onChange={(e) => setValues(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          aria-label="Các giá trị"
          placeholder="Các giá trị cách nhau bằng dấu phẩy"
        />
        <button type="button" className={button} onClick={add}>
          + Thêm phân loại
        </button>
      </div>
      {warning && (
        <p role="alert" className="text-sm text-red-700">
          {warning}
        </p>
      )}
      {rows.length > 1 && (
        <details className="rounded-xl border border-neutral-200 p-4">
          <summary className="cursor-pointer text-sm font-semibold">
            Áp dụng hàng loạt
          </summary>
          <div className="mt-3 flex flex-wrap items-end gap-2">
            {columns.map(([key, label]) => (
              <label key={key} className="text-xs">
                {label}
                <input
                  type="number"
                  min={0}
                  className={`${field} mt-1 block w-28`}
                  value={bulk[key] ?? ""}
                  onChange={(e) => setBulk({ ...bulk, [key]: e.target.value })}
                />
              </label>
            ))}
            <button
              type="button"
              className={button}
              onClick={() => {
                const patch = Object.fromEntries(
                  Object.entries(bulk)
                    .filter(([, value]) => value !== "")
                    .map(([k, v]) => [k, Number(v)]),
                );
                onRows(rows.map((v) => ({ ...v, ...patch })));
                setBulk({});
              }}
            >
              Áp dụng ô đã nhập
            </button>
          </div>
        </details>
      )}
      <div className="table-responsive variant-grid">
        <table className="table table-vcenter">
          <thead className="bg-neutral-50 text-xs text-neutral-600">
            <tr>
              {[
                "Phân loại / SKU",
                "Ảnh",
                ...columns.map((c) => c[1]),
                "Bán",
              ].map((h) => (
                <th scope="col" className="p-3" key={h}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {rows.map((v) => {
              const label = variantLabel(v.options) || "Mặc định";
              return (
                <tr key={v.id}>
                  <td className="p-2">
                    <div className="mb-1 font-medium">{label}</div>
                    <input
                      className={field}
                      aria-label={`SKU ${label}`}
                      value={v.sku}
                      maxLength={80}
                      placeholder="Tự tạo khi lưu"
                      onChange={(e) => patch(v.id, { sku: e.target.value })}
                    />
                  </td>
                  <td className="p-2">
                    <label className="relative grid size-12 cursor-pointer place-items-center overflow-hidden rounded-lg border border-dashed border-neutral-300 focus-within:ring-2">
                      {v.image ? (
                        <Image
                          unoptimized
                          fill
                          src={v.image}
                          alt={label}
                          className="object-cover"
                        />
                      ) : (
                        "+"
                      )}
                      <input
                        type="file"
                        aria-label={`Ảnh ${label}`}
                        className="sr-only"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = "";
                          if (file) {
                            const image = await upload(file);
                            if (image) patch(v.id, { image });
                          }
                        }}
                      />
                    </label>
                    {v.image && (
                      <button
                        type="button"
                        className="text-xs text-red-700"
                        onClick={() => patch(v.id, { image: null })}
                      >
                        Gỡ
                      </button>
                    )}
                  </td>
                  {columns.map(([key, title]) => (
                    <td key={key} data-label={title}>
                      <input
                        aria-label={`${title} ${label}`}
                        className={field}
                        type="number"
                        min={0}
                        step={1}
                        value={v[key] ?? ""}
                        onFocus={(e) => e.target.select()}
                        placeholder={key === "stock" ? "—" : undefined}
                        onChange={(e) =>
                          patch(v.id, {
                            [key]:
                              e.target.value === "" && key !== "price"
                                ? null
                                : Number(e.target.value),
                          })
                        }
                      />
                    </td>
                  ))}
                  <td data-label="Bán" className="p-3">
                    <input
                      type="checkbox"
                      className="size-4 accent-blue-600"
                      aria-label={`Bán ${label}`}
                      checked={v.is_active}
                      onChange={(e) =>
                        patch(v.id, { is_active: e.target.checked })
                      }
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs leading-5 text-neutral-600">
        Đơn vị giá là đồng. Giá gốc dùng để hiển thị giảm giá. Để trống tồn kho
        nếu chưa theo dõi, nhập 0 khi hết hàng. Giá nhập chỉ hiện trong quản
        trị.
      </p>
    </section>
  );
}
