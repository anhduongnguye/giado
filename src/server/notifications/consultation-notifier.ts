import "server-only";
import { escapeHtml, sendTelegramMessage } from "./telegram";

export async function notifyConsultation(
  phone: string,
  requestedAt?: string,
): Promise<boolean> {
  const formatted = requestedAt
    ? new Intl.DateTimeFormat("vi-VN", {
        timeZone: "Asia/Ho_Chi_Minh",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(new Date(requestedAt))
    : "";

  const text = [
    "<b>Yêu cầu tư vấn mới</b>",
    `Số điện thoại: <code>${escapeHtml(phone)}</code>`,
    formatted ? `Thời gian: ${escapeHtml(formatted)}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return sendTelegramMessage(text);
}
