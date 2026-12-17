"use client";
import {
  IconAdjustments,
  IconCloudUpload,
  IconDeviceFloppy,
  IconFileText,
  IconLink,
  IconPackage,
  IconPhoto,
  IconPlus,
} from "@tabler/icons-react";
import { Notice, Switch } from "@/components/admin/workspace";
import "@/components/admin/commerce.scss";
import type { JSONContent } from "@tiptap/core";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { optimize } from "@/components/admin/image-field";
import { SimpleEditor } from "@/components/tiptap-templates/simple/simple-editor";
import { type GalleryImage, variantLabel } from "@/features/products/catalog";
import type {
  AdminProduct,
  ProductCategory,
} from "@/features/products/product.types";
import { slugifyProductCategory } from "@/features/products/product-categories";
import { generateSKU, newVariant, VariantEditor } from "./variant-editor";

const panel = "card card-body stack";
const field = "form-control";
const action = "btn";
const sections = [
  { title: "Thông tin", Icon: IconPackage },
  { title: "Giá & phiên bản", Icon: IconAdjustments },
  { title: "Thư viện ảnh", Icon: IconPhoto },
  { title: "Mô tả & thông số", Icon: IconFileText },
];
export function ProductForm({
  product,
  categories,
}: {
  product?: AdminProduct;
  categories: ProductCategory[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState(0);
  const [active, setActive] = useState(product?.isActive ?? false);
  const [category, setCategory] = useState(product?.category ?? "");
  const [name, setName] = useState(product?.name ?? "");
  const [groups, setGroups] = useState(product?.options ?? []);
  const [variants, setVariants] = useState(
    product?.variants ?? [newVariant("default")],
  );
  const [gallery, setGallery] = useState<GalleryImage[]>(
    product?.gallery ?? [],
  );
  const [thumbnail, setThumb] = useState(product?.image ?? null);
  const [specs, setSpecs] = useState(
    (product?.specifications ?? []).map((s, i) => ({ ...s, key: String(i) })),
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [processing, setProcessing] = useState(false);
  const details = useRef<HTMLDivElement>(null);
  const files = useRef(new Map<string, File>());
  const doc = useRef<JSONContent>(
    product?.content ?? {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: product?.description
            ? [{ type: "text", text: product.description }]
            : [],
        },
      ],
    },
  );
  const drag = useRef<number | null>(null);
  useEffect(() => {
    const map = files.current;
    return () => {
      for (const url of map.keys()) URL.revokeObjectURL(url);
    };
  }, []);
  function keep(file: File) {
    const url = URL.createObjectURL(file);
    files.current.set(url, file);
    return url;
  }
  async function process(file: File, size = 800) {
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 20 * 1024 * 1024
    )
      throw new Error("Chọn JPG, PNG hoặc WebP tối đa 20 MB mỗi ảnh.");
    return keep(await optimize(file, size, size));
  }
  async function upload(file: File) {
    setProcessing(true);
    setError("");
    try {
      return await process(file);
    } catch {
      setError("Không xử lý được ảnh. Chọn JPG, PNG hoặc WebP tối đa 20 MB.");
      return null;
    } finally {
      setProcessing(false);
    }
  }
  async function addGallery(list: File[]) {
    if (gallery.length + list.length > 40) {
      setError("Tối đa 40 ảnh trong thư viện.");
      return;
    }
    setProcessing(true);
    setError("");
    try {
      for (const file of list) {
        const image = await process(file, 1200);
        setGallery((prev) => [...prev, { image, alt: "", variant_id: null }]);
      }
    } catch {
      setError("Có ảnh không hợp lệ. Chọn JPG, PNG hoặc WebP tối đa 20 MB.");
    } finally {
      setProcessing(false);
    }
  }
  function move(from: number, to: number) {
    if (to < 0 || to >= gallery.length) return;
    const next = [...gallery];
    next.splice(to, 0, ...next.splice(from, 1));
    setGallery(next);
  }
  async function save() {
    if (!details.current || processing || busy) return;
    const read = (key: string) =>
      details.current?.querySelector<HTMLInputElement>(`[name="${key}"]`);
    const text = (key: string) => read(key)?.value.trim() ?? "";
    if (!name.trim() || !category) {
      setTab(0);
      setError("Cần nhập tên sản phẩm và chọn danh mục.");
      return;
    }
    if (variants.some((v) => v.is_active && v.price < 1)) {
      setTab(groups.length || tab === 1 ? 1 : 0);
      setError("Vui lòng nhập giá bán cho từng phiên bản đang bán.");
      return;
    }
    if (
      variants.some(
        (v) => v.compare_at_price !== null && v.compare_at_price <= v.price,
      )
    ) {
      setTab(1);
      setError("Giá gốc phải cao hơn giá bán. Để trống nếu không giảm giá.");
      return;
    }
    if (specs.some((s) => !!s.name.trim() !== !!s.value.trim())) {
      setTab(3);
      setError("Nhập đủ tên và giá trị của từng thông số.");
      return;
    }
    const rows = variants.map((v) => ({
      ...v,
      id: v.id === "default" ? crypto.randomUUID() : v.id,
    }));
    const payload = {
      id: product?.id,
      updated_at: product?.updated_at,
      name,
      category,
      brand: text("brand"),
      summary: text("summary"),
      priority: Number(text("priority")),
      warranty: Number(text("warranty")),
      image: thumbnail,
      imageAlt: text("alt") || name,
      features: text("features")
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean),
      content: doc.current,
      specifications: specs.filter((s) => s.name.trim() || s.value.trim()),
      isActive: active,
      is_featured: read("featured")?.checked,
      options: groups,
      variants: rows.map((v) => ({
        ...v,
        sku: v.sku.trim() || generateSKU(name, v),
      })),
      gallery: gallery.map((g) => ({
        ...g,
        variant_id: g.variant_id === "default" ? rows[0].id : g.variant_id,
      })),
    };
    const data = new FormData();
    data.set(
      "data",
      JSON.stringify(payload, (_, value) => {
        if (
          typeof value === "string" &&
          files.current.has(value) &&
          !data.has(value)
        ) {
          const file = files.current.get(value);
          if (file) data.set(value, file);
        }
        return value;
      }),
    );
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/v1/admin/products/catalog", {
        method: "POST",
        body: data,
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.message ?? "Không lưu được sản phẩm.");
        setBusy(false);
        return;
      }
      router.replace(`/admin/san-pham/${result.id}`);
      router.refresh();
    } catch {
      setError(
        "Chưa xác nhận được kết quả lưu. Kiểm tra danh sách sản phẩm trước khi thử lại.",
      );
      setBusy(false);
    }
  }
  return (
    <div className="catalog-editor stack">
      <div
        className="stack"
        inert={busy || processing}
        ref={details}
        onInput={() => {
          if (error) setError("");
        }}
      >
        <nav className="nav nav-tabs editor-nav" aria-label="Các phần sản phẩm">
          {sections.map(({ title, Icon }, i) => (
            <button
              key={title}
              type="button"
              aria-pressed={tab === i}
              aria-controls={`product-panel-${i}`}
              className={tab === i ? "nav-link active" : "nav-link"}
              onClick={() => setTab(i)}
            >
              <Icon size={18} />
              {title}
              {i === 1 && <span>{variants.length}</span>}
              {i === 2 && gallery.length > 0 && <span>{gallery.length}</span>}
            </button>
          ))}
        </nav>
        <div hidden={tab !== 0} id="product-panel-0">
          <div className="writing-grid">
            <section className={panel}>
              <h2 className="card-title">Thông tin cơ bản</h2>
              <div>
                <label className="form-label required" htmlFor="product-name">
                  Tên sản phẩm
                </label>
                <input
                  className={field}
                  id="product-name"
                  required
                  maxLength={200}
                  placeholder="Ví dụ: Giá đỡ điện thoại gấp gọn"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <span className="inline-icon muted product-url">
                  <IconLink size={15} />
                  {product?.slug || slugifyProductCategory(name)
                    ? `/san-pham/${product?.slug ?? slugifyProductCategory(name)}`
                    : "Đường dẫn được tạo từ tên sản phẩm."}
                </span>
              </div>
              <div className="pair">
                <div>
                  <label
                    className="form-label required"
                    htmlFor="product-category"
                  >
                    Danh mục
                  </label>
                  <select
                    id="product-category"
                    className="form-select"
                    name="category"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="">Chọn danh mục</option>
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                        {c.isActive ? "" : " (ẩn)"}
                      </option>
                    ))}
                  </select>
                  {!categories.length && (
                    <Link className="inline-icon" href="/admin/danh-muc">
                      <IconPlus size={16} />
                      Thêm hoặc bật danh mục
                    </Link>
                  )}
                </div>
                <label>
                  Thương hiệu
                  <input
                    className={field}
                    name="brand"
                    maxLength={120}
                    defaultValue={product?.brand}
                    placeholder="Tên thương hiệu"
                  />
                </label>
                <label>
                  Bảo hành (tháng)
                  <input
                    className={field}
                    name="warranty"
                    min={0}
                    type="number"
                    defaultValue={product?.warranty ?? 0}
                  />
                </label>
                <label>
                  Thứ tự ưu tiên
                  <input
                    className={field}
                    name="priority"
                    min={0}
                    type="number"
                    defaultValue={product?.priority ?? 0}
                  />
                </label>
              </div>
              <label>
                Mô tả ngắn
                <textarea
                  className={field}
                  name="summary"
                  maxLength={1000}
                  rows={3}
                  defaultValue={product?.summary}
                  placeholder="Điểm khác biệt của sản phẩm…"
                />
              </label>
              <div className="split">
                <h2 className="card-title">Giá và tồn kho</h2>
                <button className="btn" type="button" onClick={() => setTab(1)}>
                  {groups.length
                    ? `Quản lý ${variants.length} phiên bản`
                    : "Thiết lập phân loại"}
                </button>
              </div>
              {!groups.length && variants[0] && (
                <div className="pair">
                  <label>
                    Giá bán (₫)
                    <input
                      type="number"
                      inputMode="numeric"
                      className={field}
                      min={0}
                      placeholder="Nhập giá bán"
                      value={variants[0].price || ""}
                      onChange={(e) =>
                        setVariants([
                          { ...variants[0], price: Number(e.target.value) },
                        ])
                      }
                    />
                  </label>
                  <label>
                    Tồn kho
                    <input
                      type="number"
                      inputMode="numeric"
                      className={field}
                      min={0}
                      placeholder="Chưa theo dõi"
                      value={variants[0].stock ?? ""}
                      onChange={(e) =>
                        setVariants([
                          {
                            ...variants[0],
                            stock:
                              e.target.value === ""
                                ? null
                                : Number(e.target.value),
                          },
                        ])
                      }
                    />
                  </label>
                </div>
              )}
            </section>
            <aside className="stack">
              <div className={panel}>
                <h2 className="card-title">Ảnh đại diện</h2>
                <div className="dropzone">
                  <label
                    className="dropzone-area product-photo"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={async (e) => {
                      e.preventDefault();
                      const f = e.dataTransfer.files[0];
                      if (f) {
                        const url = await upload(f);
                        if (url) setThumb(url);
                      }
                    }}
                  >
                    {thumbnail ? (
                      <Image fill unoptimized src={thumbnail} alt={name} />
                    ) : (
                      <>
                        <IconPhoto size={32} stroke={1.5} />
                        <span className="dropzone-title">
                          Kéo thả ảnh vào đây
                        </span>
                      </>
                    )}
                    <span className="btn">
                      <IconCloudUpload size={17} />
                      {thumbnail ? "Thay ảnh" : "Chọn ảnh"}
                    </span>
                    <input
                      className="dropzone-input"
                      aria-label="Ảnh đại diện"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        e.target.value = "";
                        if (f) {
                          const url = await upload(f);
                          if (url) setThumb(url);
                        }
                      }}
                    />
                  </label>
                  <div className="split muted">
                    JPG, PNG, WebP · Tối đa 20 MB
                    {thumbnail && (
                      <button
                        type="button"
                        className="text-red-700"
                        onClick={() => setThumb(null)}
                      >
                        Gỡ ảnh
                      </button>
                    )}
                  </div>
                </div>
                <label>
                  Mô tả ảnh
                  <input
                    name="alt"
                    className={field}
                    maxLength={240}
                    defaultValue={product?.imageAlt}
                    placeholder="Mặc định dùng tên sản phẩm"
                  />
                </label>
              </div>
              <div className={panel}>
                <Switch
                  label="Mở bán"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                />
                <Switch
                  label="Sản phẩm nổi bật"
                  name="featured"
                  defaultChecked={product?.is_featured}
                />
              </div>
            </aside>
          </div>
        </div>
        <div hidden={tab !== 1} id="product-panel-1">
          <VariantEditor
            name={name}
            groups={groups}
            rows={variants}
            onGroups={setGroups}
            onRows={(next) => {
              setVariants(next);
              setGallery((old) =>
                old.map((g) =>
                  g.variant_id && !next.some((v) => v.id === g.variant_id)
                    ? { ...g, variant_id: null }
                    : g,
                ),
              );
            }}
            upload={upload}
          />
        </div>
        <div hidden={tab !== 2} id="product-panel-2">
          <section className={panel}>
            <div className="split">
              <h2 className="text-base font-semibold">
                Thư viện ảnh · {gallery.length}/40
              </h2>
              <label className={`${action} cursor-pointer focus-within:ring-2`}>
                + Thêm ảnh
                <input
                  className="sr-only"
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    const list = Array.from(e.target.files ?? []);
                    e.target.value = "";
                    void addGallery(list);
                  }}
                />
              </label>
            </div>
            <p className="text-xs leading-5 text-neutral-600">
              Chọn nhiều ảnh JPG, PNG hoặc WebP. Hệ thống cắt vuông ở giữa và
              nén ảnh. Kéo thả để sắp xếp, gắn ảnh với phiên bản nếu cần.
            </p>
            <ul className="gallery-grid">
              {gallery.map((g, i) => (
                <li
                  key={g.image}
                  draggable
                  onDragStart={() => {
                    drag.current = i;
                  }}
                  onDragEnd={() => {
                    drag.current = null;
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (drag.current !== null) move(drag.current, i);
                  }}
                  className="min-w-0 rounded-xl border border-neutral-200 p-3"
                >
                  <Image
                    draggable={false}
                    width={240}
                    height={240}
                    src={g.image}
                    unoptimized
                    alt={g.alt}
                    className="aspect-square w-full rounded-lg object-cover"
                  />
                  <input
                    className={field}
                    placeholder="Mô tả ảnh"
                    aria-label={`Mô tả ảnh ${i + 1}`}
                    maxLength={240}
                    value={g.alt}
                    onChange={(e) =>
                      setGallery(
                        gallery.map((item) =>
                          item === g ? { ...g, alt: e.target.value } : item,
                        ),
                      )
                    }
                  />
                  <select
                    className={field}
                    aria-label={`Phân loại ảnh ${i + 1}`}
                    value={g.variant_id ?? ""}
                    onChange={(e) =>
                      setGallery(
                        gallery.map((item) =>
                          item === g
                            ? { ...g, variant_id: e.target.value || null }
                            : item,
                        ),
                      )
                    }
                  >
                    <option value="">Dùng chung</option>
                    {variants.map((v) => (
                      <option key={v.id} value={v.id}>
                        {variantLabel(v.options) || "Mặc định"}
                      </option>
                    ))}
                  </select>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      className={action}
                      aria-label="Đưa về trước"
                      disabled={i === 0}
                      onClick={() => move(i, i - 1)}
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      className={action}
                      aria-label="Đưa ra sau"
                      disabled={i === gallery.length - 1}
                      onClick={() => move(i, i + 1)}
                    >
                      →
                    </button>
                    <button
                      type="button"
                      className="ml-auto text-red-700"
                      onClick={() =>
                        setGallery(gallery.filter((item) => item !== g))
                      }
                    >
                      Gỡ
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <div hidden={tab !== 3} id="product-panel-3">
          <div className="stack">
            <section className={panel}>
              <label>
                Đặc điểm nổi bật
                <textarea
                  name="features"
                  rows={3}
                  className={field}
                  defaultValue={product?.features.join("\n")}
                  placeholder="Mỗi dòng một đặc điểm"
                />
              </label>
              <h2 className="card-title">Thông số kỹ thuật</h2>
              {specs.map((s) => (
                <div
                  key={s.key}
                  className="grid grid-cols-[1fr_1fr_auto] items-center gap-2"
                >
                  <input
                    className={field}
                    maxLength={100}
                    placeholder="Chất liệu"
                    aria-label="Tên thông số"
                    value={s.name}
                    onChange={(e) =>
                      setSpecs(
                        specs.map((x) =>
                          x === s ? { ...s, name: e.target.value } : x,
                        ),
                      )
                    }
                  />
                  <input
                    className={field}
                    maxLength={500}
                    placeholder="Hợp kim nhôm"
                    aria-label="Giá trị thông số"
                    value={s.value}
                    onChange={(e) =>
                      setSpecs(
                        specs.map((x) =>
                          x === s ? { ...s, value: e.target.value } : x,
                        ),
                      )
                    }
                  />
                  <button
                    type="button"
                    className="text-red-700"
                    onClick={() => setSpecs(specs.filter((x) => x !== s))}
                  >
                    Gỡ
                  </button>
                </div>
              ))}
              <button
                type="button"
                className={action}
                onClick={() =>
                  setSpecs([
                    ...specs,
                    { key: crypto.randomUUID(), name: "", value: "" },
                  ])
                }
              >
                + Thêm thông số
              </button>
            </section>
            <section className={panel}>
              <h2 className="text-base font-semibold">Mô tả chi tiết</h2>
              <SimpleEditor
                content={doc.current}
                onChange={(value) => {
                  doc.current = value;
                }}
                upload={async (file) => {
                  const bitmap = await createImageBitmap(file);
                  const scale = Math.min(
                    1,
                    1600 / Math.max(bitmap.width, bitmap.height),
                  );
                  const w = Math.max(1, Math.round(bitmap.width * scale)),
                    h = Math.max(1, Math.round(bitmap.height * scale));
                  bitmap.close();
                  return keep(await optimize(file, w, h));
                }}
              />
            </section>
          </div>
        </div>
      </div>
      <div className="card save-bar">
        <Notice error={error} />
        <div className="split">
          <span className="muted">
            {active ? "Mở bán sau khi lưu" : "Ẩn trên cửa hàng"}
          </span>
          <div className="actions">
            <Link
              className="btn"
              href={
                product ? `/admin/san-pham/${product.id}` : "/admin/san-pham"
              }
            >
              Hủy
            </Link>
            <button
              type="button"
              className="btn btn-primary"
              disabled={processing || busy}
              onClick={() => save()}
            >
              <IconDeviceFloppy size={17} />
              {processing
                ? "Đang xử lý ảnh…"
                : busy
                  ? "Đang lưu…"
                  : product
                    ? "Lưu thay đổi"
                    : "Tạo sản phẩm"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
