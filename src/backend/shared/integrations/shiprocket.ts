import { call, env } from "./http";

const BASE = "https://apiv2.shiprocket.in/v1/external";
let cached: { token: string; until: number } | undefined;

async function api<T = any>(path: string, body?: unknown) {
  if (!cached || cached.until < Date.now()) {
    const { token } = await call<{ token: string }>("Shiprocket", `${BASE}/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: env("SHIPROCKET_EMAIL"), password: env("SHIPROCKET_PASSWORD") }),
    });
    cached = { token, until: Date.now() + 12 * 3_600_000 };
  }
  return call<T>("Shiprocket", BASE + path, {
    method: body ? "POST" : "GET",
    headers: { authorization: `Bearer ${cached.token}`, "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
}

export const createShipment = (order: Record<string, unknown>) =>
  api<{ order_id: number; shipment_id: number }>("/orders/create/adhoc", { pickup_location: env("SHIPROCKET_PICKUP_LOCATION"), ...order });
export const assignAwb = (shipmentId: string) => api("/courier/assign/awb", { shipment_id: shipmentId });
export const cancelShipment = (shiprocketId: string) => api("/orders/cancel", { ids: [Number(shiprocketId)] });
export const track = (awb: string) => api(`/courier/track/awb/${encodeURIComponent(awb)}`);
