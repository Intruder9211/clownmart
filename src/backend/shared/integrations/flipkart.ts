import { call, env } from "./http";
import type { MarketOrder } from "./types";

const BASE = "https://api.flipkart.net";

async function headers() {
  const auth = Buffer.from(`${env("FLIPKART_APP_ID")}:${env("FLIPKART_APP_SECRET")}`).toString("base64");
  const { access_token } = await call<{ access_token: string }>(
    "Flipkart login",
    `${BASE}/oauth-service/oauth/token?grant_type=client_credentials&scope=Seller_Api`,
    { headers: { authorization: `Basic ${auth}` } },
  );
  return { authorization: `Bearer ${access_token}`, "content-type": "application/json" };
}

const filters = [
  { type: "preDispatch", states: ["APPROVED", "PACKING_IN_PROGRESS", "PACKED", "FORM_FAILED", "READY_TO_DISPATCH"] },
  { type: "postDispatch", states: ["SHIPPED", "DELIVERED", "PICKUP_COMPLETE"] },
  { type: "cancelled" },
];

export async function fetchOrders(since: Date): Promise<MarketOrder[]> {
  const h = await headers();
  const orders = new Map<string, MarketOrder>();
  for (const filter of filters) {
    let data = await call("Flipkart orders", `${BASE}/sellers/v3/shipments/filter/`, {
      method: "POST",
      headers: h,
      body: JSON.stringify({
        filter: { ...filter, orderDate: { from: since.toISOString(), to: new Date().toISOString() } },
        pagination: { pageSize: 20 },
        sort: { field: "orderDate", order: "asc" },
      }),
    });
    for (;;) {
      for (const shipment of data.shipments ?? []) {
        for (const item of shipment.orderItems ?? []) {
          // one record per order item, so a part-cancel only restores that item
          const externalId = `${item.orderId}:${item.orderItemId}`;
          orders.set(externalId, {
            externalId,
            cancelled: filter.type === "cancelled" || item.status === "CANCELLED",
            items: [{ sku: item.sku, quantity: Number(item.quantity) }],
          });
        }
      }
      if (!data.hasMore || !data.nextPageUrl) break;
      data = await call("Flipkart orders", `${BASE}/sellers${String(data.nextPageUrl).replace(/^\/sellers/, "")}`, { headers: h });
    }
  }
  return [...orders.values()];
}

export async function pushStock(products: { sku: string; quantity: number; flipkartFsn: string | null }[]) {
  const listed = products.filter((p) => p.flipkartFsn);
  const failed: string[] = [];
  if (!listed.length) return failed;
  const h = await headers();
  const location = env("FLIPKART_LOCATION_ID");
  for (let i = 0; i < listed.length; i += 10) {
    const batch = listed.slice(i, i + 10);
    const body = Object.fromEntries(batch.map((p) => [p.sku, { product_id: p.flipkartFsn, locations: [{ id: location, inventory: p.quantity }] }]));
    try {
      const data = await call("Flipkart stock", `${BASE}/sellers/listings/v3/update/inventory`, { method: "POST", headers: h, body: JSON.stringify(body) });
      failed.push(...batch.filter((p) => data[p.sku]?.status === "failure").map((p) => p.sku));
    } catch {
      failed.push(...batch.map((p) => p.sku));
    }
  }
  return failed;
}
