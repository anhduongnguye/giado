import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { slugifyProductCategory } from "@/features/products/product-categories";
import {
  createAdminProductCategory,
  getAdminProductCategories,
  getAdminProductCategoryBySlug,
} from "@/server/admin/admin-product-categories.service";
import { isSameOriginAdminRequest } from "@/server/admin/admin.auth";
import { authorizedAdminResponse } from "../authorize";

const headers = { "Cache-Control": "private, no-store" };

function revalidateCategoryPages() {
  revalidatePath("/admin/danh-muc");
  revalidatePath("/admin/san-pham");
  revalidatePath("/san-pham");
  revalidatePath("/san-pham/[slug]", "page");
  revalidatePath("/danh-muc/[slug]", "page");
  revalidatePath("/");
}

export async function GET() {
  const denied = await authorizedAdminResponse();
  if (denied) return denied;

  const categories = await getAdminProductCategories();
  if (!categories) {
    return Response.json(
      { message: "Vui lòng đăng nhập quản trị." },
      { status: 401, headers },
    );
  }
  return Response.json({ data: categories }, { headers });
}

export async function POST(request: Request) {
  if (!isSameOriginAdminRequest(request)) {
    return Response.json(
      { message: "Yêu cầu không hợp lệ." },
      { status: 403, headers },
    );
  }
  const denied = await authorizedAdminResponse();
  if (denied) return denied;

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json(
      { message: "Dữ liệu danh mục chưa hợp lệ." },
      { status: 400, headers },
    );
  }
  const input = body as Record<string, unknown>;
  const name = input.name;
  const description = input.description ?? "";
  const label = input.label;
  const categories = await getAdminProductCategories();
  if (!categories) {
    return Response.json(
      { message: "Vui lòng đăng nhập quản trị." },
      { status: 401, headers },
    );
  }
  const sortOrder = input.sortOrder ?? categories.length;
  const isActive = input.isActive ?? true;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.length > 120 ||
    typeof description !== "string" ||
    description.length > 500 ||
    typeof label !== "string" ||
    !label.trim() ||
    label.length > 60 ||
    typeof sortOrder !== "number" ||
    !Number.isInteger(sortOrder) ||
    sortOrder < 0 ||
    sortOrder > 9999 ||
    typeof isActive !== "boolean"
  ) {
    return Response.json(
      { message: "Tên, nhãn, mô tả hoặc thứ tự danh mục chưa hợp lệ." },
      { status: 400, headers },
    );
  }

  const baseSlug = slugifyProductCategory(name);
  if (!baseSlug) {
    return Response.json(
      { message: "Tên danh mục cần có chữ cái hoặc số." },
      { status: 400, headers },
    );
  }

  let slug =
    baseSlug === "them" ? `${baseSlug}-${randomUUID().slice(0, 6)}` : baseSlug;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const result = await createAdminProductCategory({
      slug,
      name: name.trim(),
      description: description.trim(),
      label: label.trim(),
      sortOrder,
      isActive,
    });
    if (!result) {
      return Response.json(
        { message: "Vui lòng đăng nhập quản trị." },
        { status: 401, headers },
      );
    }
    if (result.ok) {
      revalidateCategoryPages();
      const category = await getAdminProductCategoryBySlug(slug);
      if (category === undefined) {
        return Response.json(
          { message: "Vui lòng đăng nhập quản trị." },
          { status: 401, headers },
        );
      }
      if (!category) {
        return Response.json(
          { message: "Đã tạo nhưng chưa thể tải danh mục." },
          { status: 500, headers },
        );
      }
      return Response.json({ data: category }, { status: 201, headers });
    }
    if (result.reason !== "slug-taken") break;
    const suffix = randomUUID().slice(0, 6);
    slug = `${baseSlug.slice(0, 112).replace(/-+$/g, "")}-${suffix}`;
  }

  return Response.json(
    { message: "Chưa thể lưu danh mục. Vui lòng thử lại." },
    { status: 503, headers },
  );
}
