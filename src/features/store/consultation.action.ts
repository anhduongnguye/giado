"use server";

import { getPrivilegedSupabaseClient } from "@/server/db/client";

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

  try {
    const { error } = await getPrivilegedSupabaseClient()
      .from("consultation_requests")
      .upsert({ phone, requested_at: new Date().toISOString() });
    if (error) throw error;
    return {
      success: true,
      message: "Maki đã nhận yêu cầu và sẽ gọi lại cho bạn.",
    };
  } catch {
    return {
      success: false,
      message: "Chưa gửi được yêu cầu. Bạn vui lòng thử lại sau.",
    };
  }
}
