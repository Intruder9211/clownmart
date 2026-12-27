import { prisma } from "@/backend/shared/db";
import { errorResponse } from "@/backend/shared/http";
import { env } from "@/backend/shared/integrations/http";
import { whatsappOrder } from "@/backend/shared/integrations/whatsapp";

// set the same token in Shiprocket's webhook settings (sent as x-api-key)
export async function POST(req: Request) {
  try {
    if (req.headers.get("x-api-key") !== env("SHIPROCKET_WEBHOOK_TOKEN")) return Response.json({ error: "Denied" }, { status: 401 });
    const { awb, current_status } = await req.json();
    const status = String(current_status ?? "").toUpperCase();
    if (awb && status === "DELIVERED") {
      const where = { awb: String(awb), status: "SHIPPED" as const };
      await prisma.order.updateMany({ where: { ...where, paymentMethod: "COD" }, data: { paymentStatus: "PAID" } });
      await prisma.order.updateMany({ where, data: { status: "DELIVERED" } });
    } else if (awb && ["PICKED UP", "SHIPPED", "IN TRANSIT"].includes(status)) {
      const moved = await prisma.order.updateMany({ where: { awb: String(awb), status: "CONFIRMED" }, data: { status: "SHIPPED" } });
      const order = moved.count ? await prisma.order.findFirst({ where: { awb: String(awb) } }) : null;
      if (order) await whatsappOrder(order.id, "is shipped");
    }
    return Response.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
