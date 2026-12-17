"use client";
import {
  IconArrowBackUp,
  IconCloudUpload,
  IconPhoto,
  IconTrash,
} from "@tabler/icons-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { type ImageChange, useImageField } from "./image-field";
export function CoverField({
  initial,
  value,
  onChange,
  onBusy,
  disabled,
  banner = false,
  children,
}: {
  initial?: string | null;
  value: ImageChange;
  onChange: (value: ImageChange) => void;
  onBusy: (busy: boolean) => void;
  disabled: boolean;
  banner?: boolean;
  children?: ReactNode;
}) {
  const {
    busy,
    src,
    error,
    setError,
    drag,
    setDrag,
    choose,
    width,
    height,
    maxMb,
  } = useImageField({
    initial,
    value,
    onChange,
    onBusy,
    disabled,
    banner,
    landscape: !banner,
  });
  const label = banner ? "Ảnh banner" : "Ảnh đại diện";
  return (
    <fieldset className="dropzone" disabled={disabled || busy}>
      <legend className="form-label">{label}</legend>
      <label
        className="dropzone-area"
        data-dragging={drag}
        style={{ aspectRatio: banner ? "2 / 1" : "16 / 9" }}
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
          className="dropzone-input"
          type="file"
          aria-label={label}
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            void choose(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        {src ? (
          <>
            <Image src={src} fill alt={label} unoptimized />
            {children}
          </>
        ) : (
          <>
            <IconPhoto size={30} stroke={1.5} />
            <span className="dropzone-title">Kéo thả ảnh vào đây</span>
          </>
        )}
        <span className="btn">
          <IconCloudUpload size={17} />
          {busy ? "Đang xử lý…" : src ? "Thay ảnh" : "Chọn ảnh"}
        </span>
      </label>
      <div className="muted" role="status">
        {value
          ? `WebP · ${Math.ceil(value.size / 1024)} KB`
          : value === null
            ? "Ảnh sẽ được gỡ khi lưu."
            : `JPG, PNG, WebP · Tối đa ${maxMb} MB`}{" "}
        ·{" "}
        <span style={{ whiteSpace: "nowrap" }}>
          {width} × {height} px
        </span>
      </div>
      {error && (
        <p role="alert" className="invalid-feedback">
          {error}
        </p>
      )}
      {((src && (!banner || !initial)) || (initial && value !== undefined)) && (
        <div className="actions">
          {initial && value !== undefined && (
            <button
              className="btn"
              type="button"
              onClick={() => {
                onChange(undefined);
                setError("");
              }}
            >
              <IconArrowBackUp size={16} />
              Hoàn tác
            </button>
          )}
          {src && (!banner || !initial) && (
            <button
              className="btn btn-danger"
              type="button"
              onClick={() => {
                onChange(initial ? null : undefined);
                setError("");
              }}
            >
              <IconTrash size={16} />
              Gỡ ảnh
            </button>
          )}
        </div>
      )}
    </fieldset>
  );
}
