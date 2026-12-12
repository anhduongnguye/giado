export type DemoOrder = {
  code: string;
  productName: string;
  quantity: number;
  total: number;
};

export type DemoOrderResponse = { data: DemoOrder } | { message: string };
