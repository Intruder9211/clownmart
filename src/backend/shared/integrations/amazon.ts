import { call, env } from "./http";
import type { MarketOrder } from "./types";

// India is served by the EU region
const BASE = "https://sellingpartnerapi-eu.amazon.com";

async function headers() {
  const { access_token } = await call<{ access_token: string }>("Amazon login", "https://api.amazon.com/auth/o2/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: env("AMAZON_REFRESH_TOKEN"),
      client_id: env("AMAZON_LWA_CLIENT_ID"),
      client_secret: env("AMAZON_LWA_CLIENT_SECRET"),
    }),
  });
  return { "x-amz-access-token": access_token, "content-type": "application/json" };
}

export async function fetchOrders(since: Date): Promise<MarketOrder[]> {
  const h = await headers();
  const orders: MarketOrder[] = [];
  let token: string | undefined;
  do {
    const query = new URLSearchParams({ lastUpdatedAfter: since.toISOString(), marketplaceIds: env("AMAZON_MARKETPLACE_ID"), fulfilledBy: "MERCHANT" });
    if (token) query.set("paginationToken", token);
    const data = await call("Amazon orders", `${BASE}/orders/2026-01-01/orders?${query}`, { headers: h });
    for (const o of data.orders ?? []) {
      const status = o.fulfillment?.fulfillmentStatus;
      if (status === "PENDING_AVAILABILITY") continue;
      orders.push({
        externalId: o.orderId,
        cancelled: status === "CANCELLED" || status === "UNFULFILLABLE",
        createdAt: o.createdTime,
        items: (o.orderItems ?? []).map((i: any) => ({ sku: i.product?.sellerSku, quantity: Number(i.quantityOrdered) })),
      });
    }
    token = data.pagination?.nextToken;
  } while (token);
  return orders;
}

export async function pushStock(products: { sku: string; quantity: number }[]) {
  const h = await headers();
  const failed: string[] = [];
  for (const p of products) {
    const url = `${BASE}/listings/2021-08-01/items/${env("AMAZON_SELLER_ID")}/${encodeURIComponent(p.sku)}?marketplaceIds=${env("AMAZON_MARKETPLACE_ID")}`;
    try {
      const data = await call("Amazon stock", url, {
        method: "PATCH",
        headers: h,
        body: JSON.stringify({
          productType: "PRODUCT",
          patches: [{ op: "replace", path: "/attributes/fulfillment_availability", value: [{ fulfillment_channel_code: "DEFAULT", quantity: p.quantity }] }],
        }),
      });
      if (data.status && data.status !== "ACCEPTED") failed.push(p.sku);
    } catch {
      failed.push(p.sku);
    }
  }
  return failed;
}
