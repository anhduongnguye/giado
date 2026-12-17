"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FiImage, FiRotateCcw, FiTrash2, FiUploadCloud } from "react-icons/fi";

export async function optimize(file: File, width: number, height: number) {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error();
    const scale = Math.min(bitmap.width / width, bitmap.height / height);
    const cropWidth = width * scale;
    const cropHeight = height * scale;
    const targetBytes = width === height ? 102400 : 307200;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(
      bitmap,
      (bitmap.width - cropWidth) / 2,
      (bitmap.height - cropHeight) / 2,
      cropWidth,
      cropHeight,
      0,
      0,
      width,
      height,
    );
    for (const quality of [0.86, 0.76, 0.64]) {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/webp", quality),
      );
      if (blob?.type !== "image/webp") throw new Error();
      if (blob.size <= targetBytes || (quality === 0.64 && blob.size < 900000))
        return new File([blob], "image.webp", { type: blob.type });
    }
    throw new Error();
  } finally {
    bitmap.close();
  }
}

export type ImageChange = File | null | undefined;

type ImageFieldProps = {
  initial?: string | null;
  value: ImageChange;
  onChange: (value: ImageChange) => void;
  onBusy?: (busy: boolean) => void;
  disabled: boolean;
  size?: number;
  banner?: boolean;
  landscape?: boolean;
  label: string;
};

export function useImageField({
  initial,
  value,
  onChange,
  onBusy,
  disabled,
  size = 600,
  banner = false,
  landscape = false,
}: Omit<ImageFieldProps, "label">) {
  const width = banner ? 1920 : landscape ? 1200 : size;
  const height = banner ? 960 : landscape ? 675 : size;
  const maxMb = banner || landscape ? 20 : 2;
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!value) return;
    const url = URL.createObjectURL(value);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [value]);
  const src = value ? preview : value === null ? null : initial;
  async function choose(file?: File) {
    if (!file || disabled || busy) return;
    setError("");
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > maxMb * 1024 * 1024
    ) {
      setError(`Hãy chọn ảnh JPG, PNG hoặc WebP tối đa ${maxMb} MB.`);
      return;
    }
    setBusy(true);
    onBusy?.(true);
    try {
      onChange(await optimize(file, width, height));
    } catch {
      setError("Không xử lý được ảnh. Vui lòng thử ảnh khác.");
    } finally {
      setBusy(false);
      onBusy?.(false);
    }
  }
  return {
    width,
    height,
    maxMb,
    src,
    error,
    setError,
    drag,
    setDrag,
    busy,
    choose,
  };
}

export function ImageField(props: ImageFieldProps) {
  const { initial, value, onChange, disabled, banner, landscape, label } =
    props;
  const picker = useRef<HTMLInputElement>(null);
  const {
    width,
    height,
    maxMb,
    src,
    error,
    setError,
    drag,
    setDrag,
    busy,
    choose,
  } = useImageField(props);
  return (
    <fieldset
      disabled={disabled || busy}
      className="min-w-0 rounded-2xl border border-neutral-200 bg-white p-5"
    >
      <legend className="sr-only">{label}</legend>
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="font-semibold">{label}</h2>
        <span className="rounded-md bg-neutral-100 px-2 py-1 text-xs text-neutral-600">
          {banner ? "2 : 1" : landscape ? "16 : 9" : "1 : 1"}
        </span>
      </div>
      <input
        hidden
        type="file"
        ref={picker}
        accept="image/jpeg,image/png,image/webp"
        onChange={(event) => {
          void choose(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <button
        type="button"
        onClick={() => picker.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDrag(false);
          void choose(event.dataTransfer.files[0]);
        }}
        className={`group relative flex ${banner ? "aspect-[2/1] min-h-40" : landscape ? "aspect-video min-h-40" : "aspect-square"} w-full cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-dashed text-sm transition focus-visible:outline-2 disabled:cursor-wait ${drag ? "border-blue-600 bg-blue-50" : "border-neutral-300 bg-neutral-50 hover:border-neutral-600"}`}
      >
        {src ? (
          <Image
            unoptimized
            src={src}
            fill
            alt="Xem trước ảnh"
            className="pointer-events-none object-cover"
          />
        ) : (
          <>
            <span className="rounded-full border border-neutral-200 bg-white p-4 shadow-sm">
              <FiImage className="size-6 text-neutral-500" />
            </span>
            <span className="font-medium">Kéo thả hoặc chọn ảnh</span>
          </>
        )}
        <span
          className={`flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold shadow-sm ${src ? "absolute bottom-3" : ""}`}
        >
          <FiUploadCloud className="size-4" />
          {busy ? "Đang xử lý…" : src ? "Thay ảnh" : "Chọn ảnh"}
        </span>
      </button>
      <p className="mt-3 text-xs leading-5 text-neutral-500">
        JPG, PNG hoặc WebP · Tối đa {maxMb} MB
        <br />
        Cắt ở giữa và nén thành WebP {width} × {height} px.
      </p>
      <div role="status" className="mt-2 text-xs font-medium text-emerald-700">
        {value
          ? `Ảnh mới · ${Math.ceil(value.size / 1024)} KB`
          : value === null
            ? "Ảnh sẽ bị xóa khi lưu."
            : null}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
      {(src || value !== undefined) && (
        <div className="mt-4 flex flex-wrap justify-between gap-3 border-t border-neutral-100 pt-3 text-sm">
          {src && (!banner || !initial) && (
            <button
              type="button"
              className="flex items-center gap-2 text-red-700"
              onClick={() => {
                setError("");
                onChange(initial ? null : undefined);
              }}
            >
              <FiTrash2 />
              Gỡ ảnh
            </button>
          )}
          {initial && value !== undefined && (
            <button
              type="button"
              className="flex items-center gap-2"
              onClick={() => {
                setError("");
                onChange(undefined);
              }}
            >
              <FiRotateCcw />
              Hoàn tác
            </button>
          )}
        </div>
      )}
      {initial && value && (
        <p className="mt-3 text-xs text-neutral-600">
          Ảnh mới sẽ thay ảnh cũ sau khi lưu thành công.
        </p>
      )}
    </fieldset>
  );
}
