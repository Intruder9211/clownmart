import { markPaid } from "@/backend/client/orders";
import { errorResponse } from "@/backend/shared/http";
import { env } from "@/backend/shared/integrations/http";
import { validSignature } from "@/backend/shared/integrations/razorpay";

export async function POST(req: Request) {
  try {
    const raw = await req.text();
    if (!validSignature(raw, req.headers.get("x-razorpay-signature") ?? "", env("RAZORPAY_WEBHOOK_SECRET")))
      return Response.json({ error: "Bad signature" }, { status: 401 });
    const event = JSON.parse(raw);
    const payment = event.payload?.payment?.entity;
    if (event.event === "payment.captured" && payment?.order_id) await markPaid(payment.order_id, payment.id);
    return Response.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
