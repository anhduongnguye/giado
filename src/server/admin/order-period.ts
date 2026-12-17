// Vietnam uses UTC+7 throughout the year. Keep the upper bound exclusive.
export function vietnamDay(now = new Date()) {
  const offset = 7 * 60 * 60 * 1000;
  const local = new Date(now.getTime() + offset);
  const start = local.setUTCHours(0, 0, 0, 0) - offset;
  return {
    start: new Date(start).toISOString(),
    end: new Date(start + 86_400_000).toISOString(),
  };
}

export const orderScopes = {
  today: "Đơn hôm nay",
  pending: "Chờ xác nhận",
  shipping: "Đang giao",
};
export type OrderScope = keyof typeof orderScopes;
