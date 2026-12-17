import type { JSONContent } from "@tiptap/core";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { combinationKey, combinations } from "@/features/products/catalog";
import { slugifyProductCategory } from "@/features/products/product-categories";
import { isSameOriginAdminRequest } from "@/server/admin/admin.auth";
import { getPrivilegedSupabaseClient } from "@/server/db/client";
import { findProductForAdminById } from "@/server/products/products.repository";
import { validateContent } from "@/server/products/rich-text";
import { imageStore } from "@/server/storage/images";
import { authorizedAdminResponse } from "../../authorize";

const number = z.number().int().nonnegative().max(2147483647);
const name = z.string().trim().min(1);
const image = name.max(2048).nullable();
const schema = z.object({
  id: z.uuid().optional(),
  updated_at: z.string().optional(),
  name: name.max(200),
  category: name.max(120),
  brand: z.string().trim().max(120),
  summary: z.string().trim().max(1000),
  features: z.array(name.max(400)).max(50),
  image,
  imageAlt: z.string().trim().max(240),
  priority: number,
  warranty: number,
  is_featured: z.boolean(),
  isActive: z.boolean(),
  specifications: z
    .array(z.object({ name: name.max(100), value: name.max(500) }))
    .max(80),
  content: z.record(z.string(), z.unknown()),
  options: z
    .array(
      z.object({
        name: name.max(50),
        values: z
          .array(
            z.object({
              name: name.max(60),
              color: z
                .string()
                .regex(/^#[a-f\d]{6}$/i)
                .optional(),
            }),
          )
          .min(1)
          .max(200),
      }),
    )
    .max(6),
  variants: z
    .array(
      z.object({
        id: z.uuidv4(),
        sku: name.max(80).toUpperCase(),
        options: z.record(z.string(), name),
        price: number,
        stock: number.nullable(),
        weight: number.nullable(),
        cost_price: number.nullable(),
        compare_at_price: number.nullable(),
        image,
        is_active: z.boolean(),
      }),
    )
    .min(1)
    .max(200),
  gallery: z
    .array(
      z.object({
        image: name.max(2048),
        alt: z.string().max(240),
        variant_id: z.uuid().nullable(),
      }),
    )
    .max(40),
});
function unique(values: string[]) {
  return new Set(values.map((v) => v.toLowerCase())).size === values.length;
}
function fail(message: string, status = 400) {
  return Response.json({ message }, { status });
}
function inlineImages(doc: JSONContent | null): JSONContent[] {
  if (!doc) return [];
  return doc.type === "image"
    ? [doc]
    : (doc.content ?? []).flatMap(inlineImages);
}
type Media = {
  image: string | null;
  gallery: { image: string }[];
  variants: { image: string | null }[];
  content: JSONContent | null;
};
function urls(product: Media) {
  return new Set(
    [
      product.image,
      ...product.gallery.map((x) => x.image),
      ...product.variants.map((x) => x.image),
      ...inlineImages(product.content).map((x) => x.attrs?.src),
    ].filter((s): s is string => typeof s === "string" && !!s),
  );
}
export async function POST(request: Request) {
  if (!isSameOriginAdminRequest(request))
    return fail("Yêu cầu không hợp lệ.", 403);
  const denied = await authorizedAdminResponse();
  if (denied) return denied;
  if (Number(request.headers.get("content-length")) > 25000000)
    return fail("Tổng ảnh sau khi nén vượt 25 MB.", 413);
  const form = await request.formData().catch(() => null);
  if (!form) return fail("Dữ liệu chưa hợp lệ.");
  const parsed = schema.safeParse(
    await Promise.resolve()
      .then(() => JSON.parse(String(form.get("data"))))
      .catch(() => null),
  );
  if (!parsed.success)
    return fail(
      "Kiểm tra tên, danh mục, thông số và giá trị các phiên bản. Các số phải là số nguyên không âm.",
    );
  const input = parsed.data;
  const slug = slugifyProductCategory(input.name);
  if (!slug) return fail("Tên sản phẩm cần chứa chữ hoặc số.");
  if (
    !unique(input.options.map((g) => g.name)) ||
    input.options.some((g) => !unique(g.values.map((v) => v.name))) ||
    !unique(input.specifications.map((x) => x.name))
  )
    return fail("Tên thuộc tính, thông số hoặc giá trị bị trùng.");
  const required = new Set(combinations(input.options).map(combinationKey));
  const ids = input.variants.map((v) => v.id);
  if (
    !unique(ids) ||
    !unique(input.variants.map((v) => v.sku)) ||
    !input.variants.every((v) => required.delete(combinationKey(v.options))) ||
    required.size ||
    input.gallery.some((g) => g.variant_id && !ids.includes(g.variant_id))
  )
    return fail("Kiểm tra tổ hợp phân loại, ảnh và các mã SKU bị trùng.");
  if (
    input.variants.some(
      (v) =>
        (v.is_active && !v.price) ||
        (v.compare_at_price !== null && v.compare_at_price <= v.price),
    )
  )
    return fail(
      "Giá bán phải lớn hơn 0 với phiên bản đang bán. Giá gốc phải cao hơn giá bán.",
    );
  const previous = input.id ? await findProductForAdminById(input.id) : null;
  if (input.id && (!previous || input.updated_at !== previous.updated_at))
    return fail(
      "Sản phẩm hoặc tồn kho đã thay đổi. Tải lại trang để kiểm tra.",
      409,
    );
  const old = previous ? urls(previous) : new Set<string>();
  const storage = imageStore("products");
  const files = new Map<string, string>();
  async function upload(path: string | null, folder: string) {
    if (!path || old.has(path)) return path;
    if (files.has(path)) return files.get(path) ?? null;
    if (!path.startsWith("blob:")) throw Error("image");
    const file = form?.get(path);
    if (!(file instanceof File)) throw Error("file");
    const url = await storage.upload(folder, file);
    files.set(path, url);
    return url;
  }
  async function cleanup() {
    await Promise.all(Array.from(files.values(), (url) => storage.remove(url)));
  }
  let doc: JSONContent | null;
  try {
    input.image = await upload(input.image, "thumbnails");
    for (const v of input.variants) v.image = await upload(v.image, "variants");
    for (const photo of input.gallery)
      photo.image = (await upload(photo.image, "gallery")) ?? "";
    for (const node of inlineImages(input.content)) {
      if (node.attrs?.src?.startsWith("blob:"))
        node.attrs.src = await upload(node.attrs.src, "content");
      else if (!old.has(node.attrs?.src)) throw Error("inline");
    }
    doc = validateContent(JSON.stringify(input.content), true);
    if (!doc) throw Error("content");
  } catch {
    await cleanup();
    return fail(
      "Kiểm tra ảnh và nội dung. Hãy chèn ảnh bằng nút Ảnh và đợi xử lý xong.",
    );
  }
  const payload = {
    ...input,
    slug,
    content: doc,
    description:
      doc.content
        ?.map((n) => n.content?.map((t) => t.text).join(""))
        .filter(Boolean)
        .join("\n") ?? "",
  };
  const db = getPrivilegedSupabaseClient();
  const { data, error } = await db.rpc("save_product_catalog", {
    payload: JSON.parse(JSON.stringify(payload)),
  });
  if (error || !data) {
    if (error?.code) await cleanup();
    if (error?.code === "23505")
      return fail("Mã SKU hoặc đường dẫn sản phẩm đã tồn tại.", 409);
    if (error?.code === "PT422")
      return fail(
        "Có đơn chưa hoàn tất. Hãy giữ phân loại và chế độ theo dõi kho của phiên bản đó, hoặc tạm ẩn phiên bản.",
        409,
      );
    if (error?.code === "PT409")
      return fail(
        "Tồn kho hoặc sản phẩm vừa thay đổi. Tải lại trang để kiểm tra.",
        409,
      );
    return fail("Không thể lưu sản phẩm. Kiểm tra lại dữ liệu.", 500);
  }
  const keep = urls(payload);
  await Promise.all(
    [...old].filter((url) => !keep.has(url)).map((url) => storage.remove(url)),
  );
  revalidatePath("/", "layout");
  return Response.json({ id: data });
}
