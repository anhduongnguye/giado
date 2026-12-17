"use client";

import {
  IconArrowBackUp,
  IconCloudUpload,
  IconDeviceFloppy,
  IconLink,
  IconPhoto,
  IconPlus,
  IconTrash,
} from "@tabler/icons-react";
import Image from "next/image";
import Link from "next/link";
import { useActionState, useState } from "react";
import {
  type ImageChange,
  useImageField,
} from "@/components/admin/image-field";
import { saveProductCategoryAction } from "@/features/admin-product-categories/product-category-form.action";
import type { ProductCategory } from "@/features/products/product.types";
import { slugifyProductCategory } from "@/features/products/product-categories";

import "./product-category-form.scss";

export function ProductCategoryForm({
  category,
  defaultPriority = 0,
}: {
  category?: ProductCategory;
  defaultPriority?: number;
}) {
  const [state, save, pending] = useActionState(saveProductCategoryAction, {});
  const [name, setName] = useState(category?.name ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const [priority, setPriority] = useState(
    String(category?.priority ?? defaultPriority),
  );
  const [active, setActive] = useState(category?.isActive ?? true);
  const [image, setImage] = useState<ImageChange>();
  const {
    busy: processing,
    src,
    choose,
    drag,
    setDrag,
    error,
    setError,
    width,
    height,
    maxMb,
  } = useImageField({
    initial: category?.thumbnail,
    value: image,
    onChange: setImage,
    disabled: pending,
  });
  const slug =
    category && name.trim() === category.name
      ? category.slug
      : slugifyProductCategory(name);
  const slugChanged = category && slug && slug !== category.slug;
  const backHref = category
    ? `/admin/danh-muc/${category.slug}`
    : "/admin/danh-muc";
  const errors = state.fieldErrors;
  const nameError = state.values?.name === name && errors?.name;
  const priorityError = state.values?.priority === priority && errors?.priority;
  const descriptionError =
    state.values?.description === description && errors?.description;

  function submit(data: FormData) {
    if (pending || processing) return;
    if (image) data.set("thumbnail", image);
    if (category) {
      data.set("categorySlug", category.slug);
      if (image === null) data.set("removeThumbnail", "on");
      if (image !== undefined && category.thumbnail)
        data.set("previousThumbnail", category.thumbnail);
    }
    save(data);
  }

  return (
    <form className="card" action={submit} noValidate>
      {state.message && (
        <div role="alert" className="alert alert-danger">
          {state.message}
        </div>
      )}
      <div className="card-body">
        <section aria-labelledby="info-title">
          <h2 className="card-title" id="info-title">
            Thông tin chung
          </h2>
          <div>
            <label className="form-label required" htmlFor="name">
              Tên danh mục
            </label>
            <input
              id="name"
              name="name"
              required
              maxLength={120}
              className={nameError ? "form-control is-invalid" : "form-control"}
              value={name}
              placeholder="Ví dụ: Giá đỡ điện thoại"
              onChange={(e) => setName(e.target.value)}
              aria-invalid={!!nameError}
              aria-describedby={nameError ? "name-error" : "slug-preview"}
            />
            {nameError ? (
              <div role="alert" id="name-error" className="invalid-feedback">
                {nameError}
              </div>
            ) : (
              <div className="form-hint slug-preview" id="slug-preview">
                <IconLink aria-hidden="true" size={16} />
                <span>
                  {slug ? (
                    <>
                      {category && !slugChanged
                        ? "Đường dẫn hiện tại"
                        : "Đường dẫn dự kiến"}{" "}
                      <strong>/san-pham?danh-muc={slug}</strong>
                      {slugChanged && (
                        <span className="slug-notice">
                          Khi lưu, đường dẫn sẽ thay đổi. Các sản phẩm vẫn thuộc
                          danh mục này.
                        </span>
                      )}
                    </>
                  ) : (
                    "Đường dẫn được tạo tự động từ tên danh mục."
                  )}
                </span>
              </div>
            )}
          </div>
          <div>
            <div className="description-label">
              <label className="form-label" htmlFor="description">
                Mô tả
              </label>
              <span className="counter">{description.length}/500</span>
            </div>
            <textarea
              id="description"
              name="description"
              className={
                descriptionError ? "form-control is-invalid" : "form-control"
              }
              value={description}
              rows={5}
              maxLength={500}
              placeholder="Giới thiệu ngắn về nhóm sản phẩm này…"
              onChange={(e) => setDescription(e.target.value)}
              aria-invalid={!!descriptionError}
              aria-describedby={
                descriptionError ? "description-error" : undefined
              }
            />
            {descriptionError && (
              <div
                role="alert"
                className="invalid-feedback"
                id="description-error"
              >
                {descriptionError}
              </div>
            )}
          </div>
          <div>
            <label className="form-label required" htmlFor="priority">
              Thứ tự ưu tiên
            </label>
            <div className="priority-row">
              <input
                className={
                  priorityError ? "form-control is-invalid" : "form-control"
                }
                id="priority"
                name="priority"
                type="number"
                min={0}
                max={9999}
                step={1}
                required
                inputMode="numeric"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                aria-invalid={!!priorityError}
                aria-describedby={
                  priorityError ? "priority-error" : "priority-hint"
                }
              />
              {priorityError ? (
                <div
                  role="alert"
                  className="invalid-feedback"
                  id="priority-error"
                >
                  {priorityError}
                </div>
              ) : (
                <span className="form-hint" id="priority-hint">
                  Số nhỏ hơn hiển thị trước.
                </span>
              )}
            </div>
          </div>
        </section>
        <section aria-labelledby="photo-title">
          <h2 className="card-title" id="photo-title">
            Ảnh danh mục
          </h2>
          <div className="dropzone">
            <label
              className="dropzone-area"
              data-dragging={drag}
              onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                void choose(e.dataTransfer.files[0]);
              }}
            >
              <input
                type="file"
                className="dropzone-input"
                aria-label="Chọn ảnh danh mục"
                accept="image/jpeg,image/png,image/webp"
                disabled={pending || processing}
                onChange={(e) => {
                  void choose(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              {src ? (
                <Image
                  src={src}
                  fill
                  unoptimized
                  alt="Xem trước ảnh danh mục"
                  className="object-contain"
                />
              ) : (
                <>
                  <span className="photo-icon">
                    <IconPhoto size={32} stroke={1.5} aria-hidden="true" />
                  </span>
                  <span className="dropzone-title">Kéo thả ảnh vào đây</span>
                  <span className="dropzone-hint">
                    JPG, PNG hoặc WebP · Tối đa {maxMb} MB
                  </span>
                </>
              )}
              <span className="btn choose-photo">
                <IconCloudUpload size={18} aria-hidden="true" />
                {processing ? "Đang xử lý…" : src ? "Thay ảnh" : "Chọn ảnh"}
              </span>
            </label>
            <div className="photo-meta" role="status">
              {image ? (
                <span>
                  WebP · {width} × {height} px · {Math.ceil(image.size / 1024)}{" "}
                  KB
                </span>
              ) : image === null ? (
                <span>Ảnh sẽ được gỡ khi lưu.</span>
              ) : src ? (
                <span>Ảnh hiện tại</span>
              ) : (
                <span>
                  Tự cắt giữa ảnh · WebP{" "}
                  <span className="whitespace-nowrap">
                    {width} × {height} px
                  </span>
                </span>
              )}
              {category?.thumbnail && image !== undefined && (
                <button
                  className="restore-photo"
                  type="button"
                  disabled={pending || processing}
                  onClick={() => {
                    setImage(undefined);
                    setError("");
                  }}
                >
                  <IconArrowBackUp size={16} aria-hidden="true" /> Hoàn tác
                </button>
              )}
              {src && (
                <button
                  type="button"
                  disabled={pending || processing}
                  onClick={() => {
                    setImage(category?.thumbnail ? null : undefined);
                    setError("");
                  }}
                >
                  <IconTrash size={16} aria-hidden="true" /> Gỡ ảnh
                </button>
              )}
            </div>
            {error && (
              <div role="alert" className="invalid-feedback">
                {error}
              </div>
            )}
          </div>
        </section>
      </div>
      <div className="card-footer">
        <label className="form-check form-switch">
          <input
            className="form-check-input"
            type="checkbox"
            role="switch"
            aria-checked={active}
            name="isActive"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
          />
          <span className="form-check-label">Hiển thị trên cửa hàng</span>
        </label>
        <div className="btn-list">
          <Link href={backHref} className="btn">
            Hủy
          </Link>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={pending || processing}
          >
            {category ? (
              <>
                <IconDeviceFloppy size={18} aria-hidden="true" />
                {pending ? "Đang lưu…" : "Lưu thay đổi"}
              </>
            ) : (
              <>
                <IconPlus size={18} aria-hidden="true" />
                {pending ? "Đang tạo…" : "Tạo danh mục"}
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
