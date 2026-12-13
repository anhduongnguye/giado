import { revalidatePath } from "next/cache";
import type { ProductUpdateInput } from "@/features/products/product.types";
import { isProductCategorySlug } from "@/features/products/product-categories";
import {
  getAdminProductById,
  setAdminProductActive,
  updateAdminProduct,
} from "@/server/admin/admin-products.service";
import { getAdminProductCategoryBySlug } from "@/server/admin/admin-product-categories.service";
import { isSameOriginAdminRequest } from "@/server/admin/admin.auth";
import { authorizedAdminResponse } from "../../authorize";

const headers = { "Cache-Control": "private, no-store" };
const idPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const localImagePattern =
  /^\/images\/products\/[a-zA-Z0-9_-]+\.(?:png|jpe?g|webp|avif)$/;
const storageImagePattern =
  /^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/product-images\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:png|jpe?g|webp|avif)$/;

type RouteContext = { params: Promise<{ id: string }> };

function invalid(message: string) {
  return Response.json({ message }, { status: 400, headers });
}

function revalidateProductPages(slug?: string) {
  revalidatePath("/admin/san-pham");
  revalidatePath("/san-pham");
  if (slug) revalidatePath(`/san-pham/${slug}`);
  revalidatePath("/");
}

export async function GET(_request: Request, { params }: RouteContext) {
  const denied = await authorizedAdminResponse();
  if (denied) return denied;

  const { id } = await params;
  if (!idPattern.test(id)) return invalid("Mã sản phẩm chưa hợp lệ.");

  const product = await getAdminProductById(id);
  if (product === undefined) {
    return Response.json(
      { message: "Vui lòng đăng nhập quản trị." },
      { status: 401, headers },
    );
  }
  if (!product) {
    return Response.json(
      { message: "Không tìm thấy sản phẩm." },
      { status: 404, headers },
    );
  }

  return Response.json({ data: product }, { headers });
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

  const { id } = await params;
  if (!idPattern.test(id)) return invalid("Mã sản phẩm chưa hợp lệ.");

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return invalid("Dữ liệu cập nhật chưa hợp lệ.");
  }

  const input = body as Record<string, unknown>;
  const patch: ProductUpdateInput = {};

  if (input.name !== undefined) {
    if (
      typeof input.name !== "string" ||
      !input.name.trim() ||
      input.name.length > 200
    ) {
      return invalid("Tên sản phẩm chưa hợp lệ.");
    }
    patch.name = input.name.trim();
  }

  if (input.category !== undefined) {
    if (!isProductCategorySlug(input.category)) {
      return invalid("Danh mục sản phẩm chưa hợp lệ.");
    }
    const category = await getAdminProductCategoryBySlug(input.category);
    if (category === undefined) {
      return Response.json(
        { message: "Vui lòng đăng nhập quản trị." },
        { status: 401, headers },
      );
    }
    if (!category) return invalid("Không tìm thấy danh mục sản phẩm.");
    patch.category = input.category;
  }

  if (input.summary !== undefined) {
    if (typeof input.summary !== "string" || input.summary.length > 500) {
      return invalid("Mô tả ngắn chưa hợp lệ.");
    }
    patch.summary = input.summary.trim();
  }

  if (input.price !== undefined) {
    if (
      typeof input.price !== "number" ||
      !Number.isInteger(input.price) ||
      input.price < 0 ||
      input.price > 2_147_483_647
    ) {
      return invalid("Giá sản phẩm chưa hợp lệ.");
    }
    patch.price = input.price;
  }

  if (input.description !== undefined) {
    if (
      typeof input.description !== "string" ||
      input.description.length > 5000
    ) {
      return invalid("Mô tả sản phẩm chưa hợp lệ.");
    }
    patch.description = input.description.trim();
  }

  if (input.image !== undefined) {
    if (
      input.image !== null &&
      (typeof input.image !== "string" ||
        (input.image.trim() !== "" &&
          !localImagePattern.test(input.image.trim()) &&
          !storageImagePattern.test(input.image.trim())))
    ) {
      return invalid("Đường dẫn ảnh chưa hợp lệ.");
    }
    patch.image =
      typeof input.image === "string" && input.image.trim()
        ? input.image.trim()
        : null;
    if (!patch.image && input.imageAlt === undefined) patch.imageAlt = "";
    if (patch.image && input.imageAlt === undefined) {
      return invalid("Vui lòng gửi mô tả ảnh cùng với ảnh sản phẩm.");
    }
  }

  if (input.imageAlt !== undefined) {
    if (typeof input.imageAlt !== "string" || input.imageAlt.length > 240) {
      return invalid("Mô tả ảnh chưa hợp lệ.");
    }
    patch.imageAlt = input.imageAlt.trim();
  }

  if (input.features !== undefined) {
    if (
      !Array.isArray(input.features) ||
      input.features.length > 20 ||
      input.features.some(
        (feature) =>
          typeof feature !== "string" ||
          !feature.trim() ||
          feature.length > 200,
      )
    ) {
      return invalid("Danh sách đặc điểm chưa hợp lệ.");
    }
    patch.features = input.features.map((feature) =>
      (feature as string).trim(),
    );
  }

  if (input.isActive !== undefined) {
    if (typeof input.isActive !== "boolean") {
      return invalid("Trạng thái sản phẩm chưa hợp lệ.");
    }
    patch.isActive = input.isActive;
  }

  if (Object.keys(patch).length === 0) {
    return invalid("Không có trường nào để cập nhật.");
  }

  const result = await updateAdminProduct(id, patch);
  if (result === undefined) {
    return Response.json(
      { message: "Vui lòng đăng nhập quản trị." },
      { status: 401, headers },
    );
  }
  if (!result) {
    return Response.json(
      { message: "Không tìm thấy sản phẩm." },
      { status: 404, headers },
    );
  }

  revalidateProductPages(result.slug);
  return Response.json({ data: result }, { headers });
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

  const { id } = await params;
  if (!idPattern.test(id)) return invalid("Mã sản phẩm chưa hợp lệ.");

  const product = await setAdminProductActive(id, false);
  if (product === undefined) {
    return Response.json(
      { message: "Vui lòng đăng nhập quản trị." },
      { status: 401, headers },
    );
  }
  if (!product) {
    return Response.json(
      { message: "Không tìm thấy sản phẩm." },
      { status: 404, headers },
    );
  }

  revalidateProductPages(product.slug);
  return Response.json({ data: product }, { headers });
}
