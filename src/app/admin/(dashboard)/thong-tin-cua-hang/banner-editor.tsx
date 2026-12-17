"use client";

import {
  IconDeviceFloppy,
  IconPencil,
  IconPlus,
  IconTrash,
} from "@tabler/icons-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { CoverField } from "@/components/admin/cover-field";
import type { ImageChange } from "@/components/admin/image-field";
import { Notice, Switch, Visibility } from "@/components/admin/workspace";
import { type Banner, bannerFields } from "@/features/store/banner";

export function BannerEditor({ initial }: { initial: Banner[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<number | null>(null);
  const [draft, setDraft] = useState({
    pre_title: "",
    title: "",
    description: "",
  });
  const [image, setImage] = useState<ImageChange>();
  const [busy, setBusy] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState("");
  const [failure, setFailure] = useState("");
  const current = items.find((item) => item.position === editing);
  function select(position: number | null) {
    const item = items.find((row) => row.position === position);
    setDraft({
      pre_title: item?.pre_title ?? "",
      title: item?.title ?? "",
      description: item?.description ?? "",
    });
    setEditing(position);
    setImage(undefined);
    setFailure("");
    setMessage("");
  }
  async function send(
    position: number,
    form: FormData,
    method: "POST" | "PATCH" | "DELETE",
  ) {
    if (busy || processing) return;
    const item = items.find((row) => row.position === position);
    form.set("position", String(position));
    if (item) form.set("revision", item.revision);
    setBusy(true);
    setFailure("");
    setMessage("");
    try {
      const response = await fetch("/api/v1/admin/banners", {
        method,
        body: form,
      });
      const result = await response.json();
      if (!response.ok) {
        setFailure(result.message);
        return;
      }
      const others = items.filter((row) => row.position !== position);
      setItems(result.data ? [...others, result.data] : others);
      select(null);
      setMessage(
        method === "DELETE"
          ? `Đã xóa banner ${position}.`
          : `Đã lưu banner ${position}.`,
      );
      router.refresh();
    } catch {
      setFailure("Chưa nhận được kết quả. Vui lòng tải lại trang để kiểm tra.");
    } finally {
      setBusy(false);
    }
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    const form = new FormData(event.currentTarget);
    if (!current && !image) {
      setFailure("Vui lòng chọn ảnh banner.");
      return;
    }
    if (image) form.set("image", image);
    form.set("is_active", form.has("is_active") ? "on" : "off");
    void send(editing, form, current ? "PATCH" : "POST");
  }
  return (
    <section className="stack" aria-labelledby="banner-title">
      <div className="split">
        <h2 className="section-heading" id="banner-title">
          Banner trang chủ
        </h2>
        <span className="muted">
          {items.filter((item) => item.is_active).length}/3 đang hiển thị
        </span>
      </div>
      <Notice message={message} error={failure} />
      {editing === null ? (
        <div className="thirds">
          {[1, 2, 3].map((position) => {
            const item = items.find((row) => row.position === position);
            return item ? (
              <article key={position} className="card banner-slot">
                <div className="cover">
                  <Image src={item.image} alt={item.title} fill unoptimized />
                </div>
                <div className="card-body">
                  <div className="split">
                    <span className="muted">Banner {position}</span>
                    <Visibility active={item.is_active}>
                      {item.is_active ? "Đang hiển thị" : "Đang ẩn"}
                    </Visibility>
                  </div>
                  {item.pre_title && <p className="muted">{item.pre_title}</p>}
                  <h3 className="card-title">{item.title}</h3>
                  {item.description && (
                    <p className="muted">{item.description}</p>
                  )}
                </div>
                <div className="card-footer">
                  <button
                    type="button"
                    disabled={busy}
                    className="btn btn-danger btn-icon"
                    style={{ marginRight: "auto" }}
                    aria-label={`Xóa banner ${position}`}
                    onClick={() => {
                      if (
                        window.confirm(
                          `Xóa banner ${position} cùng ảnh và nội dung? Thao tác này không thể hoàn tác.`,
                        )
                      )
                        void send(position, new FormData(), "DELETE");
                    }}
                  >
                    <IconTrash size={18} />
                  </button>
                  <button
                    type="button"
                    className="btn"
                    disabled={busy}
                    onClick={() => select(position)}
                  >
                    <IconPencil size={16} />
                    Chỉnh sửa
                  </button>
                </div>
              </article>
            ) : (
              <button
                disabled={busy}
                type="button"
                key={position}
                className="empty banner-create"
                onClick={() => select(position)}
              >
                <IconPlus size={28} />
                <span>Thêm banner {position}</span>
                <span className="muted">Ảnh ngang 2:1</span>
              </button>
            );
          })}
        </div>
      ) : (
        <form className="card" onSubmit={submit}>
          <div className="card-header">
            <h3 className="card-title">
              {current ? "Chỉnh sửa" : "Thêm"} banner {editing}
            </h3>
          </div>
          <div className="card-body pair">
            <div className="stack">
              <CoverField
                banner
                initial={current?.image}
                value={image}
                onChange={setImage}
                onBusy={setProcessing}
                disabled={busy}
              >
                <span className="banner-copy">
                  <span>{draft.pre_title}</span>
                  <strong>{draft.title}</strong>
                  <span>{draft.description}</span>
                </span>
              </CoverField>
              <p className="form-hint">
                Chữ nằm bên trái ảnh. Đặt sản phẩm ở giữa hoặc lệch phải để dễ
                nhìn trên điện thoại.
              </p>
            </div>
            <fieldset disabled={busy} className="stack">
              {bannerFields.map(({ name, label, limit }) => {
                const attrs = {
                  id: name,
                  name,
                  className: "form-control",
                  maxLength: limit,
                  value: draft[name],
                  onChange: (
                    event: React.ChangeEvent<
                      HTMLInputElement | HTMLTextAreaElement
                    >,
                  ) => setDraft({ ...draft, [name]: event.target.value }),
                };
                return (
                  <div key={name}>
                    <div className="split">
                      <label
                        className={
                          name === "title"
                            ? "form-label required"
                            : "form-label"
                        }
                        htmlFor={name}
                      >
                        {label}
                      </label>
                      <span className="muted">
                        {draft[name].length}/{limit}
                      </span>
                    </div>
                    {name === "pre_title" ? (
                      <input {...attrs} />
                    ) : (
                      <textarea
                        {...attrs}
                        required={name === "title"}
                        rows={3}
                      />
                    )}
                    {name === "title" && (
                      <p className="form-hint">
                        Nhấn Enter để xuống dòng, tối đa 3 dòng.
                      </p>
                    )}
                  </div>
                );
              })}
            </fieldset>
          </div>
          <div className="card-footer">
            <div style={{ marginRight: "auto" }}>
              <Switch
                label="Hiển thị trên trang chủ"
                name="is_active"
                disabled={busy}
                defaultChecked={current?.is_active ?? true}
              />
            </div>
            <button
              type="button"
              disabled={busy || processing}
              className="btn"
              onClick={() => select(null)}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={busy || processing}
            >
              <IconDeviceFloppy size={17} />
              {busy ? "Đang lưu…" : "Lưu banner"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
