export type MarketOrder = {
  externalId: string;
  cancelled: boolean;
  createdAt?: string;
  items: { sku: string; quantity: number }[];
};
