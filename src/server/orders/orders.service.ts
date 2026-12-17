import "server-only";

import {
  MAX_ORDER_ITEM_COUNT,
  MAX_ORDER_ITEM_QUANTITY,
  MAX_ORDER_NOTE_LENGTH,
  type OrderConfirmationItem,
  type OrderResponse,
  type OrderStatus,
} from "@/features/checkout/order.types";
import type { Json } from "@/server/db/database.types";
import type { OrderNotification } from "@/server/notifications/order-notifier";
import { saveOrder } from "./orders.repository";

const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const requestIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const allowedStatuses = new Set<OrderStatus>([
  "pending",
  "confirmed",
  "shipping",
  "completed",
  "cancelled",
]);

function validateOrder(input: unknown) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { message: "Thông tin đặt hàng chưa hợp lệ." };
  }

  const { requestId, items, fullName, phone, address, note } = input as Record<
    string,
    unknown
  >;
  if (typeof requestId !== "string" || !requestIdPattern.test(requestId)) {
    return { message: "Mã yêu cầu đặt hàng chưa hợp lệ." };
  }

  if (
    !Array.isArray(items) ||
    items.length < 1 ||
    items.length > MAX_ORDER_ITEM_COUNT
  ) {
    return { message: "Giỏ hàng cần có từ 1 đến 50 sản phẩm." };
  }

  if (
    typeof fullName !== "string" ||
    !fullName.trim() ||
    fullName.trim().length > 100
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

  if (
    typeof address !== "string" ||
    !address.trim() ||
    address.trim().length > 300
  ) {
    return { message: "Vui lòng nhập địa chỉ giao hàng." };
  }

  if (
    note !== undefined &&
    (typeof note !== "string" || note.trim().length > MAX_ORDER_NOTE_LENGTH)
  ) {
    return { message: "Ghi chú tối đa 1.000 ký tự." };
  }

  const normalizedItems = new Map<
    string,
    {
      slug: string;
      variantId: string | null;
      quantity: number;
      expectedUnitPrice: number;
    }
  >();
  for (const item of items) {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      return { message: "Thông tin sản phẩm trong giỏ chưa hợp lệ." };
    }
    const record = item as Record<string, unknown>;
    const { slug, quantity, expectedUnitPrice, variantId = null } = record;
    if (
      (variantId !== null &&
        (typeof variantId !== "string" || !requestIdPattern.test(variantId))) ||
      typeof slug !== "string" ||
      slug.length > 120 ||
      !slugPattern.test(slug) ||
      typeof quantity !== "number" ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      quantity > MAX_ORDER_ITEM_QUANTITY ||
      typeof expectedUnitPrice !== "number" ||
      !Number.isSafeInteger(expectedUnitPrice) ||
      expectedUnitPrice < 1 ||
      expectedUnitPrice > 2_147_483_647
    ) {
      return { message: "Thông tin sản phẩm trong giỏ chưa hợp lệ." };
    }

    const key = variantId ?? slug;
    const existing = normalizedItems.get(key);
    if (existing) {
      const combinedQuantity = existing.quantity + quantity;
      if (
        existing.slug !== slug ||
        existing.expectedUnitPrice !== expectedUnitPrice ||
        combinedQuantity > MAX_ORDER_ITEM_QUANTITY
      ) {
        return { message: "Số lượng sản phẩm trong giỏ chưa hợp lệ." };
      }
      existing.quantity = combinedQuantity;
    } else {
      normalizedItems.set(key, {
        slug,
        variantId,
        quantity,
        expectedUnitPrice,
      });
    }
  }

  return {
    args: {
      request_id: requestId,
      requested_items: Array.from(normalizedItems.values(), (item) => ({
        slug: item.slug,
        variant_id: item.variantId,
        quantity: item.quantity,
        expected_unit_price: item.expectedUnitPrice,
      })) as Json,
      recipient_name: fullName.trim(),
      recipient_phone: normalizedPhone,
      delivery_address: address.trim(),
      customer_note: typeof note === "string" ? note.trim() : "",
    },
  };
}

function readOrderItems(value: Json): OrderConfirmationItem[] {
  if (!Array.isArray(value)) throw new Error("Invalid order response items.");
  return value.map((entry) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      throw new Error("Invalid order response item.");
    }
    const item = entry as Record<string, Json>;
    if (
      typeof item.productSlug !== "string" ||
      typeof item.productName !== "string" ||
      typeof item.unitPrice !== "number" ||
      typeof item.quantity !== "number" ||
      typeof item.lineTotal !== "number"
    ) {
      throw new Error("Invalid order response item.");
    }
    return {
      productSlug: item.productSlug,
      variantId: typeof item.variantId === "string" ? item.variantId : null,
      sku: typeof item.sku === "string" ? item.sku : null,
      options: (item.options ?? {}) as Record<string, string>,
      productName: item.productName,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      lineTotal: item.lineTotal,
    };
  });
}

export async function createOrder(input: unknown): Promise<{
  status: number;
  body: OrderResponse;
  notification?: OrderNotification;
}> {
  const result = validateOrder(input);
  if (result.args === undefined) {
    return { status: 400, body: { message: result.message } };
  }

  const { data, error } = await saveOrder(result.args);
  if (error) {
    switch (error.code) {
      case "PT400":
        return {
          status: 400,
          body: { message: "Thông tin đặt hàng hoặc số lượng chưa hợp lệ." },
        };
      case "PT404":
        return {
          status: 404,
          body: {
            message: "Có sản phẩm trong giỏ hiện không còn mở bán.",
          },
        };
      case "PT409":
        return {
          status: 409,
          body: {
            message:
              "Yêu cầu đặt hàng đã được gửi với thông tin khác. Vui lòng tải lại trang rồi thử lại.",
          },
        };
      case "PT422":
        return {
          status: 409,
          body: {
            message: "Không đủ tồn kho. Vui lòng kiểm tra lại số lượng.",
          },
        };
      case "PT412":
        return {
          status: 409,
          body: {
            message:
              "Giá sản phẩm đã thay đổi. Mình đã cập nhật giá mới; vui lòng kiểm tra giỏ hàng rồi đặt lại.",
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

  if (!data || !allowedStatuses.has(data.status as OrderStatus)) {
    throw new Error("Order database returned an invalid confirmation.");
  }

  const order = {
    code: data.code,
    status: data.status as OrderStatus,
    total: data.total,
    items: readOrderItems(data.items),
  };
  return {
    status: 201,
    body: { data: order },
    notification:
      order.status === "pending"
        ? {
            code: order.code,
            items: order.items,
            fullName: result.args.recipient_name,
            phone: result.args.recipient_phone,
            address: result.args.delivery_address,
            note: result.args.customer_note,
            quantity: order.items.reduce((sum, item) => sum + item.quantity, 0),
            total: order.total,
          }
        : undefined,
  };
}
