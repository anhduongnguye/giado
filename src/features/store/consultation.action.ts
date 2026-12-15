"use server";

import { notifyConsultation } from "@/server/notifications/consultation-notifier";

export async function requestConsultation(_: unknown, data: FormData) {
  const phone = String(data.get("phone") ?? "")
    .replace(/[\s.-]/g, "")
    .replace(/^\+84/, "0");
  if (!/^0[35789]\d{8}$/.test(phone)) {
    return {
      success: false,
      message: "Vui lòng nhập số di động Việt Nam hợp lệ.",
    };
  }

  const requestedAt = new Date().toISOString();
  const sent = await notifyConsultation(phone, requestedAt);
  if (!sent) {
    return {
      success: false,
      message: "Chưa gửi được yêu cầu. Bạn vui lòng thử lại sau.",
    };
  }
  return {
    success: true,
    message: "Maki đã nhận yêu cầu và sẽ gọi lại cho bạn.",
  };
}
