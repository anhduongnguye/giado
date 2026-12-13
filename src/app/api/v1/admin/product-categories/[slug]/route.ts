import { revalidatePath } from "next/cache";
import type { ProductCategoryUpdateInput } from "@/features/products/product.types";
import {
  getAdminProductCategoryBySlug,
  setAdminProductCategoryActive,
  updateAdminProductCategory,
} from "@/server/admin/admin-product-categories.service";
import { isSameOriginAdminRequest } from "@/server/admin/admin.auth";
import { authorizedAdminResponse } from "../../authorize";

const headers = { "Cache-Control": "private, no-store" };
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
type RouteContext = { params: Promise<{ slug: string }> };

function invalid(message: string) {
  return Response.json({ message }, { status: 400, headers });
}

function revalidateCategoryPages() {
  revalidatePath("/admin/danh-muc");
  revalidatePath("/admin/san-pham");
  revalidatePath("/san-pham");
  revalidatePath("/san-pham/[slug]", "page");
  revalidatePath("/danh-muc/[slug]", "page");
  revalidatePath("/");
}

export async function GET(_request: Request, { params }: RouteContext) {
  const denied = await authorizedAdminResponse();
  if (denied) return denied;

  const { slug } = await params;
  if (slug.length > 120 || !slugPattern.test(slug)) {
    return invalid("Mã danh mục chưa hợp lệ.");
  }

  const category = await getAdminProductCategoryBySlug(slug);
  if (category === undefined) {
    return Response.json(
      { message: "Vui lòng đăng nhập quản trị." },
      { status: 401, headers },
    );
  }
  if (!category) {
    return Response.json(
      { message: "Không tìm thấy danh mục." },
      { status: 404, headers },
    );
  }
  return Response.json({ data: category }, { headers });
}

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!isSameOriginAdminRequest(request)) {
    return Response.json(
      { message: "Yêu cầu không hợp lệ." },
      { status: 403, headers },
    );
  }
  const denied = await authorizedAdminResponse();
  if (denied) return denied;

  const { slug } = await params;
  if (slug.length > 120 || !slugPattern.test(slug)) {
    return invalid("Mã danh mục chưa hợp lệ.");
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return invalid("Dữ liệu cập nhật chưa hợp lệ.");
  }

  const input = body as Record<string, unknown>;
  const patch: ProductCategoryUpdateInput = {};
  if (input.name !== undefined) {
    if (
      typeof input.name !== "string" ||
      !input.name.trim() ||
      input.name.length > 120
    ) {
      return invalid("Tên danh mục chưa hợp lệ.");
    }
    patch.name = input.name.trim();
  }
  if (input.description !== undefined) {
    if (
      typeof input.description !== "string" ||
      input.description.length > 500
    ) {
      return invalid("Mô tả danh mục chưa hợp lệ.");
    }
    patch.description = input.description.trim();
  }
  if (input.label !== undefined) {
    if (
      typeof input.label !== "string" ||
      !input.label.trim() ||
      input.label.length > 60
    ) {
      return invalid("Nhãn danh mục chưa hợp lệ.");
    }
    patch.label = input.label.trim();
  }
  if (input.sortOrder !== undefined) {
    if (
      typeof input.sortOrder !== "number" ||
      !Number.isInteger(input.sortOrder) ||
      input.sortOrder < 0 ||
      input.sortOrder > 9999
    ) {
      return invalid("Thứ tự hiển thị chưa hợp lệ.");
    }
    patch.sortOrder = input.sortOrder;
  }
  if (input.isActive !== undefined) {
    if (typeof input.isActive !== "boolean") {
      return invalid("Trạng thái danh mục chưa hợp lệ.");
    }
    patch.isActive = input.isActive;
  }
  if (Object.keys(patch).length === 0) {
    return invalid("Không có trường nào để cập nhật.");
  }

  const category = await updateAdminProductCategory(slug, patch);
  if (category === undefined) {
    return Response.json(
      { message: "Vui lòng đăng nhập quản trị." },
      { status: 401, headers },
    );
  }
  if (!category) {
    return Response.json(
      { message: "Không tìm thấy danh mục." },
      { status: 404, headers },
    );
  }
  revalidateCategoryPages();
  return Response.json({ data: category }, { headers });
}

export async function DELETE(request: Request, { params }: RouteContext) {
  if (!isSameOriginAdminRequest(request)) {
    return Response.json(
      { message: "Yêu cầu không hợp lệ." },
      { status: 403, headers },
    );
  }
  const denied = await authorizedAdminResponse();
  if (denied) return denied;

  const { slug } = await params;
  if (slug.length > 120 || !slugPattern.test(slug)) {
    return invalid("Mã danh mục chưa hợp lệ.");
  }
  const category = await setAdminProductCategoryActive(slug, false);
  if (category === undefined) {
    return Response.json(
      { message: "Vui lòng đăng nhập quản trị." },
      { status: 401, headers },
    );
  }
  if (!category) {
    return Response.json(
      { message: "Không tìm thấy danh mục." },
      { status: 404, headers },
    );
  }
  revalidateCategoryPages();
  return Response.json({ data: category }, { headers });
}
