"use client";
import {
  IconDeviceFloppy,
  IconExternalLink,
  IconLink,
  IconTrash,
} from "@tabler/icons-react";
import type { JSONContent } from "@tiptap/core";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { CoverField } from "@/components/admin/cover-field";
import type { ImageChange } from "@/components/admin/image-field";
import {
  adminDate,
  Notice,
  Switch,
  Workspace,
} from "@/components/admin/workspace";
import { SimpleEditor } from "@/components/tiptap-templates/simple/simple-editor";
import type { PostRow } from "@/features/blog/blog.types";
import { slugifyProductCategory } from "@/features/products/product-categories";

export function PostEditor({ post }: { post?: PostRow }) {
  const router = useRouter();
  const [title, setTitle] = useState(post?.title ?? "");
  const [category, setCategory] = useState(post?.category ?? "");
  const [active, setActive] = useState(post?.is_active ?? false);
  const [image, setImage] = useState<ImageChange>();
  const [processing, setProcessing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const doc = useRef<JSONContent>(
    (post?.content as JSONContent) ?? {
      type: "doc",
      content: [{ type: "paragraph" }],
    },
  );
  const slug =
    post?.title === title.trim() ? post.slug : slugifyProductCategory(title);
  async function save(remove = false) {
    if (
      remove &&
      !window.confirm(
        "Xóa bài viết này và ảnh đại diện? Thao tác này không thể hoàn tác.",
      )
    )
      return;
    if (!remove && (!slug || !category.trim())) {
      setError("Nhập tiêu đề và danh mục bài viết.");
      return;
    }
    const form = new FormData();
    if (post) form.set("id", post.id);
    if (!remove) {
      form.set("title", title);
      form.set("category", category);
      form.set("content", JSON.stringify(doc.current));
      form.set("active", active ? "yes" : "no");
      if (image) form.set("thumbnail", image);
      if (image === null) form.set("remove", "yes");
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/v1/admin/posts", {
        method: remove ? "DELETE" : post ? "PATCH" : "POST",
        body: form,
      });
      if (!response.ok) {
        setError((await response.json()).message);
        setBusy(false);
        return;
      }
      router.replace("/admin/bai-viet");
      router.refresh();
    } catch {
      setError("Chưa nhận được kết quả. Kiểm tra lại danh sách bài viết.");
      setBusy(false);
    }
  }
  return (
    <Workspace
      title={post ? "Chỉnh sửa bài viết" : "Thêm bài viết"}
      back={{ href: "/admin/bai-viet", label: "Bài viết" }}
      actions={
        post?.is_active && (
          <Link
            href={`/bai-viet/${post.slug}`}
            className="btn"
            target="_blank"
            rel="noreferrer"
          >
            <IconExternalLink size={17} />
            Xem bài đã đăng
          </Link>
        )
      }
    >
      <div className="writing-grid" inert={busy}>
        <div className="card">
          <div className="card-body stack">
            <div>
              <label className="form-label required" htmlFor="post-title">
                Tiêu đề
              </label>
              <input
                id="post-title"
                className="form-control"
                placeholder="Nhập tiêu đề bài viết"
                value={title}
                required
                maxLength={200}
                onChange={(e) => setTitle(e.target.value)}
              />
              <div className="split muted" style={{ marginTop: ".5rem" }}>
                <span
                  className="inline-icon"
                  style={{ overflowWrap: "anywhere" }}
                >
                  <IconLink size={15} />
                  {slug
                    ? `/bai-viet/${slug}`
                    : "Đường dẫn được tạo từ tiêu đề."}
                </span>
                <span>{title.length}/200</span>
              </div>
            </div>
            <section aria-labelledby="post-content">
              <h2 id="post-content" className="form-label required">
                Nội dung
              </h2>
              <SimpleEditor
                content={doc.current}
                onChange={(value) => {
                  doc.current = value;
                }}
              />
            </section>
          </div>
        </div>
        <div className="stack">
          <section className="card">
            <div className="card-header">
              <h2 className="card-title">Xuất bản</h2>
              {post && (
                <span className="muted">
                  Tạo ngày {adminDate(post.created_at)}
                </span>
              )}
            </div>
            <div className="card-body stack">
              <div>
                <label className="form-label required" htmlFor="post-category">
                  Chuyên mục
                </label>
                <input
                  id="post-category"
                  className="form-control"
                  value={category}
                  required
                  maxLength={80}
                  placeholder="Ví dụ: Kinh nghiệm"
                  onChange={(e) => setCategory(e.target.value)}
                />
              </div>
              <CoverField
                initial={post?.thumbnail}
                value={image}
                onChange={setImage}
                onBusy={setProcessing}
                disabled={busy}
              />
              <div>
                <Switch
                  label="Hiển thị công khai"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                />
                <p className="form-hint" style={{ marginTop: ".5rem" }}>
                  {active
                    ? "Khách hàng sẽ thấy bài viết sau khi lưu."
                    : post?.is_active
                      ? "Khi lưu, bài viết sẽ được ẩn khỏi cửa hàng."
                      : "Bản nháp chỉ hiển thị trong trang quản trị."}
                </p>
              </div>
              <Notice error={error} />
            </div>
            <div className="card-footer">
              <Link href="/admin/bai-viet" className="btn">
                Hủy
              </Link>
              <button
                type="button"
                className="btn btn-primary"
                disabled={busy || processing}
                onClick={() => save()}
              >
                <IconDeviceFloppy size={17} />
                {busy
                  ? "Đang xử lý…"
                  : active
                    ? post?.is_active
                      ? "Lưu thay đổi"
                      : "Đăng bài"
                    : "Lưu bản nháp"}
              </button>
            </div>
          </section>
          {post && (
            <button
              type="button"
              className="btn btn-danger"
              style={{ justifySelf: "end" }}
              disabled={busy || processing}
              onClick={() => save(true)}
            >
              <IconTrash size={17} />
              Xóa bài viết
            </button>
          )}
        </div>
      </div>
    </Workspace>
  );
}
