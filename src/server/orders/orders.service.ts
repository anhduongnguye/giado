import "server-only";

import { randomUUID } from "node:crypto";
import {
  MAX_ORDER_QUANTITY,
  type OrderResponse,
} from "@/features/checkout/order.types";
import { saveOrder } from "./orders.repository";

function validateOrder(input: unknown) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { message: "Thông tin đặt hàng chưa hợp lệ." };
  }

  const { requestId, productSlug, quantity, fullName, phone, address } =
    input as Record<string, unknown>;
  if (
    typeof productSlug !== "string" ||
    productSlug.length > 120 ||
    !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(productSlug)
  ) {
    return { message: "Sản phẩm bạn chọn chưa hợp lệ." };
  }

  if (
    requestId !== undefined &&
    (typeof requestId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        requestId,
      ))
  ) {
    return { message: "Mã yêu cầu đặt hàng chưa hợp lệ." };
  }

  if (
    typeof quantity !== "number" ||
    !Number.isSafeInteger(quantity) ||
    quantity < 1 ||
    quantity > MAX_ORDER_QUANTITY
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

  const normalizedPhone =
    typeof phone === "string" && phone.length <= 24
      ? phone.replace(/[\s().-]/g, "")
      : "";
  if (!/^\+?\d{8,15}$/.test(normalizedPhone)) {
    return { message: "Vui lòng nhập số điện thoại hợp lệ." };
  }

  if (typeof address !== "string" || !address.trim() || address.length > 300) {
    return { message: "Vui lòng nhập địa chỉ giao hàng." };
  }

  return {
    args: {
      request_id: requestId ?? randomUUID(),
      requested_slug: productSlug,
      requested_quantity: quantity,
      recipient_name: fullName.trim(),
      recipient_phone: normalizedPhone,
      delivery_address: address.trim(),
    },
  };
}

export async function createOrder(
  input: unknown,
): Promise<{ status: number; body: OrderResponse }> {
  const result = validateOrder(input);
  if (!result.args) return { status: 400, body: { message: result.message } };

  const { data, error } = await saveOrder(result.args);
  if (error) {
    switch (error.code) {
      case "PT400":
        return {
          status: 400,
          body: { message: "Vui lòng nhập số lượng hợp lệ." },
        };
      case "PT404":
        return {
          status: 404,
          body: { message: "Sản phẩm này hiện không mở bán." },
        };
      case "PT409":
        return {
          status: 409,
          body: {
            message:
              "Yêu cầu này đã tạo đơn với thông tin ban đầu. Vui lòng liên hệ cửa hàng nếu cần sửa.",
          },
        };
      default:
        console.error("Order database error", error.code);
        return {
          status: 503,
          body: { message: "Chưa thể tiếp nhận đơn hàng. Vui lòng thử lại." },
        };
    }
  }

  return {
    status: 201,
    body: {
      data: {
        code: data.code,
        productName: data.product_name,
        quantity: data.quantity,
        total: data.total,
      },
    },
  };
}
