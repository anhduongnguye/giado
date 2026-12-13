import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import type {
  AdminProduct,
  CreateProductResult,
} from "@/features/products/product.types";
import { isProductCategorySlug } from "@/features/products/product-categories";
import { getAdminProductCategories } from "@/server/admin/admin-product-categories.service";
import {
  createAdminProduct,
  getAdminProducts,
} from "@/server/admin/admin-products.service";
import { isSameOriginAdminRequest } from "@/server/admin/admin.auth";
import { authorizedAdminResponse } from "../authorize";

const headers = { "Cache-Control": "private, no-store" };
const namePattern = /[^\s]/;
const descriptionPattern = /[^\s]/;
const localImagePattern =
  /^\/images\/products\/[a-zA-Z0-9_-]+\.(?:png|jpe?g|webp|avif)$/;
const storageImagePattern =
  /^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/product-images\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:png|jpe?g|webp|avif)$/;

function slugify(name: string) {
  return name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120)
    .replace(/-+$/g, "");
}

export async function GET() {
  const denied = await authorizedAdminResponse();
  if (denied) return denied;

  const products = await getAdminProducts();
  return Response.json({ data: products }, { headers });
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
      { message: "Dữ liệu sản phẩm chưa hợp lệ." },
      { status: 400, headers },
    );
  }

  const input = body as Record<string, unknown>;
  const { name, description, category } = input;
  const rawImage = input.image;
  const normalizedImage =
    typeof rawImage === "string" ? rawImage.trim() : rawImage;
  if (
    typeof name !== "string" ||
    !namePattern.test(name) ||
    name.length > 200 ||
    typeof description !== "string" ||
    !descriptionPattern.test(description) ||
    description.length > 5000 ||
    (category !== undefined && !isProductCategorySlug(category)) ||
    (input.summary !== undefined &&
      (typeof input.summary !== "string" || input.summary.length > 500)) ||
    (input.price !== undefined &&
      (!Number.isInteger(input.price) ||
        Number(input.price) < 0 ||
        Number(input.price) > 2_147_483_647)) ||
    (normalizedImage !== undefined &&
      normalizedImage !== null &&
      (typeof normalizedImage !== "string" ||
        (!localImagePattern.test(normalizedImage) &&
          !storageImagePattern.test(normalizedImage)))) ||
    (input.imageAlt !== undefined &&
      (typeof input.imageAlt !== "string" || input.imageAlt.length > 240)) ||
    (input.features !== undefined &&
      (!Array.isArray(input.features) ||
        input.features.length > 20 ||
        input.features.some(
          (feature) =>
            typeof feature !== "string" ||
            !feature.trim() ||
            feature.length > 200,
        ))) ||
    (input.isActive !== undefined && typeof input.isActive !== "boolean")
  ) {
    return Response.json(
      { message: "Thông tin sản phẩm chưa hợp lệ." },
      { status: 400, headers },
    );
  }

  const image =
    typeof normalizedImage === "string" && normalizedImage
      ? normalizedImage
      : null;
  const imageAlt =
    typeof input.imageAlt === "string" ? input.imageAlt.trim() : "";
  if (image && !imageAlt) {
    return Response.json(
      { message: "Vui lòng mô tả ảnh sản phẩm." },
      { status: 400, headers },
    );
  }

  const categories = await getAdminProductCategories();
  if (!categories) {
    return Response.json(
      { message: "Vui lòng đăng nhập quản trị." },
      { status: 401, headers },
    );
  }
  const selectedCategory = isProductCategorySlug(category)
    ? categories.find((item) => item.slug === category && item.isActive)
    : categories.find((item) => item.isActive);
  if (!selectedCategory) {
    return Response.json(
      { message: "Vui lòng chọn một danh mục đang hoạt động." },
      { status: 400, headers },
    );
  }

  const baseSlug = slugify(name);
  if (!baseSlug) {
    return Response.json(
      { message: "Tên sản phẩm cần có chữ cái hoặc số." },
      { status: 400, headers },
    );
  }

  let slug = baseSlug;
  let result: CreateProductResult | undefined;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    result = await createAdminProduct({
      slug,
      name: name.trim(),
      category: selectedCategory.slug,
      summary: typeof input.summary === "string" ? input.summary.trim() : "",
      price: typeof input.price === "number" ? input.price : 0,
      image,
      imageAlt: image ? imageAlt : "",
      description: description.trim(),
      features: Array.isArray(input.features)
        ? input.features.map((feature) => (feature as string).trim())
        : [],
      isActive: input.isActive === true,
    });
    if (!result) break;
    if (result.ok || result.reason !== "slug-taken") break;
    const suffix = randomUUID().slice(0, 6);
    slug = `${baseSlug.slice(0, 112).replace(/-+$/g, "")}-${suffix}`;
  }

  if (!result) {
    return Response.json(
      { message: "Vui lòng đăng nhập quản trị." },
      { status: 401, headers },
    );
  }
  if (!result.ok) {
    return Response.json(
      { message: "Chưa thể lưu sản phẩm. Vui lòng thử lại." },
      { status: 503, headers },
    );
  }

  revalidatePath("/admin/san-pham");
  revalidatePath("/san-pham");
  revalidatePath("/");

  const product: AdminProduct | undefined = (await getAdminProducts())?.find(
    (item) => item.id === result.id,
  );
  return Response.json(
    { data: product ?? { id: result.id } },
    { status: 201, headers },
  );
}
