import "server-only";

import { randomBytes } from "node:crypto";
import type { DemoOrderResponse } from "@/features/checkout/order.types";
import { findDemoProduct } from "@/server/products/demo-products";

export function createDemoOrder(input: unknown): DemoOrderResponse {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { message: "Thông tin đặt hàng chưa hợp lệ." };
  }

  const { productSlug, quantity, fullName, phone, address } = input as Record<
    string,
    unknown
  >;
  const product =
    typeof productSlug === "string" ? findDemoProduct(productSlug) : undefined;

  if (!product) return { message: "Không tìm thấy sản phẩm bạn chọn." };

  if (
    typeof quantity !== "number" ||
    !Number.isSafeInteger(quantity) ||
    quantity < 1 ||
    !Number.isSafeInteger(product.price * quantity)
  ) {
    return { message: "Vui lòng nhập số lượng hợp lệ." };
  }

  if (
    typeof fullName !== "string" ||
    !fullName.trim() ||
    fullName.length > 100
  ) {
    return { message: "Vui lòng nhập họ và tên người nhận." };
  }

  if (
    typeof phone !== "string" ||
    phone.length > 24 ||
    !/^\+?\d{8,15}$/.test(phone.replace(/[\s().-]/g, ""))
  ) {
    return { message: "Vui lòng nhập số điện thoại hợp lệ." };
  }

  if (typeof address !== "string" || !address.trim() || address.length > 300) {
    return { message: "Vui lòng nhập địa chỉ giao hàng." };
  }

  return {
    data: {
      code: `DEMO-${randomBytes(6).toString("hex").toUpperCase()}`,
      productName: product.name,
      quantity,
      total: product.price * quantity,
    },
  };
}
