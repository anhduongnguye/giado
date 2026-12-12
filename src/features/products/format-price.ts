const priceFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
});

export function formatPrice(amount: number) {
  return priceFormatter.format(amount);
}
