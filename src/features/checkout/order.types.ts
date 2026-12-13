export const MAX_ORDER_QUANTITY = 2_147_483_647;

export type OrderConfirmation = {
  code: string;
  productName: string;
  quantity: number;
  total: number;
};

export type OrderResponse = { data: OrderConfirmation } | { message: string };
