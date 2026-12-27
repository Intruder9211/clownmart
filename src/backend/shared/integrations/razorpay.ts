import { createHmac, timingSafeEqual } from "node:crypto";
import { call, env } from "./http";

export async function createPaymentOrder(amountRupees: number, receipt: string) {
  const auth = Buffer.from(`${env("RAZORPAY_KEY_ID")}:${env("RAZORPAY_KEY_SECRET")}`).toString("base64");
  return call<{ id: string }>("Razorpay", "https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { authorization: `Basic ${auth}`, "content-type": "application/json" },
    body: JSON.stringify({ amount: Math.round(amountRupees * 100), currency: "INR", receipt }),
  });
}

export async function refundPayment(paymentId: string, amountRupees: number) {
  const auth = Buffer.from(`${env("RAZORPAY_KEY_ID")}:${env("RAZORPAY_KEY_SECRET")}`).toString("base64");
  return call<{ id: string }>("Razorpay refund", `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}/refund`, {
    method: "POST",
    headers: { authorization: `Basic ${auth}`, "content-type": "application/json" },
    body: JSON.stringify({ amount: Math.round(amountRupees * 100) }),
  });
}

export function validSignature(data: string, signature: string, secret: string) {
  const expected = Buffer.from(createHmac("sha256", secret).update(data).digest("hex"));
  const given = Buffer.from(signature);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
